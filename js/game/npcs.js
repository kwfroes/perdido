import {npcResponseContext,npcResponseScene,resolveNpcResponse} from '../systems/npcResponses.js';
import {makeRelationshipSignal,stepRelationshipSignal,drawRelationshipSignal} from '../ui/relationshipSignal.js';
import {adaptVillagePlaces} from '../systems/communityHabitat.js';
import {LEGENDS,LEARNED_LEGENDS,TIERS} from '../systems/legends.js';
import {teachingQuote,teachingPreference,learnFromLeader,ingredientOffers,ingredientQuote,exchangeIngredient} from '../systems/npcLegends.js';
import {NPC_BODY,npcPace,easedNpcPace} from "../systems/npcPace.js";
import {selectPlayerDialogue,selectSocialDialogue} from '../systems/npcDialogue.js';
import {identityOf,npcMind,recordPlayerEncounter,recordIdentityEvent,relationshipStage} from '../systems/npcIdentity.js';
import { societyOf,pantryOf,householdOf,reputationLabel,shareFamilyMeal } from '../systems/villageSociety.js';
import { donationOptions,donate,recipes,tradeQuote,trade } from '../systems/villageTrade.js';
import { ITEMS } from '../data/items.js';
import {profileSenses} from '../systems/npcProfiles.js';
import { stepCommunity,reportedDanger,helperTask,completeHelp } from '../systems/npcCommunity.js';
import { GOODS, workOf, cargoCount, cargoLabel, workTask, workJob, workTool, workSeconds, canProduce, produce, canDeliver, deliver, repairWork, toolForJob, collectForNeed, canEmergencyCollect, rainSubsistence } from '../systems/npcWork.js';
import { stepSocial, talkWithPlayer } from '../systems/npcSocial.js';
import { allocatePantry } from '../systems/pantryReservations.js';
// 6B (pacote A) — moradores das vilas: identidade (semente), pontos de atividade, rotas navegáveis (A* em cache),
// ativação por distância (liga a 30 tiles, desliga a 45: histerese), desenho e conversa. A posição vem da agenda
// (js/systems/npcSchedule.js): é função do relógio, então chegar à vila mostra cada um no meio do que fazia.
import { TILE as TS, TERRAIN as TR } from '../world/constants.js';
import { mulberry32 } from '../world/noise.js';
import { streamSeed } from '../world/seed.js';
import { astar } from '../world/algo.js';
import { OBJECT_DEFS } from '../data/objects.js';
import { ROLES, PROFILES, NPC, FIRST, FEM_SHARE, ACTIVITY_ANIM, CAN_ANIM } from '../data/npcRoutines.js';
import { NPC_SPRITES } from '../data/npcSprites.js';
import { advanceMind, choose, remember, recall, needAction, supplyPlan, planStep, nextStep, finishPlan, abandonPlan, trace } from '../systems/agentMind.js';
import { perceive, HUMAN_SENSES, sensoryMemory, lineOfSight } from '../engine/perception.js';
import { CONFIG } from '../core/config.js';
import { stateAt, dayKind, dayTasks, placePoint } from '../systems/npcSchedule.js';

const SEX_WORD = { f: 'fem', m: 'mas' };
export function hasCompanion(physics,n){
  if(n.hidden)return false;
  for(const b of physics.query({x:n.x-48,y:n.y-48,w:96,h:96})){
    const q=b.agent;
    if(b.kind==='npc'&&q!==n&&q.village===n.village&&!q.hidden&&q.state==='SOCIALIZING'&&Math.hypot(q.x-n.x,q.y-n.y)<48&&lineOfSight(physics.collision,n.x,n.y-2,q.x,q.y-2))return true;
  }
  return false;
}
export class NpcMixin {
  initNpcs() { this.npcs = []; for (const v of this.villages || []) this.populateVillage(v); this._npcActive = new Set(); this._npcT = 0; this._socialPairs = []; this._ambientPair=null;this._ambientAfter=0;this._npcRainSeen=null;this._npcRainEnded=null; }
  ensureVillageHealers(){
    for(const v of this.villages||[]){
      const ns=this.npcs.filter(n=>n.village===v&&!n.departed);
      if(ns.some(n=>n.role==='curandeiro')||ns.length<6)continue;
      const candidates=ns.filter(n=>!['lider','guardiao'].includes(n.role)&&!cargoCount(n));
      const n=candidates.find(n=>n.role==='morador')||[...candidates].reverse().find(n=>ns.filter(q=>q.role===n.role).length>1)||candidates.find(n=>n.role==='artesao');
      if(n){identityOf(n);n.role='curandeiro';n._taskDay=null;n._tasks=null;n._goal=null;n._nav=null;}
    }
  }
  // ---------- geração (identidade e lugares) ----------
  populateVillage(v) {
    const W = this.world, isle = W.vilaIsles.find(q => q.id === v.isle), rng = mulberry32(streamSeed(W.key || W.code, 'moradores-' + v.isle));
    v.places = this.villagePlaces(v, isle); v.routes = new Map();societyOf(v,this.clock?.minutes||0);
    const n = v.residents, roles = ['lider', ...PROFILES[v.povo]].slice(0, n), names = { f: [...FIRST[v.povo].f], m: [...FIRST[v.povo].m] };
    const sexes = roles.map(r => r === 'morador' ? null : (rng() < FEM_SHARE[r][v.povo] ? 'f' : 'm'));
    roles.forEach((r, k) => { if (r !== 'morador') return; const f = sexes.filter(x => x === 'f').length, m = sexes.filter(x => x === 'm').length;
      sexes[k] = f < m ? 'f' : m < f ? 'm' : (rng() < FEM_SHARE.morador[v.povo] ? 'f' : 'm'); });
    roles.forEach((role, k) => {
      const sex = sexes[k], list = names[sex], name = list.splice(Math.floor(rng() * list.length), 1)[0] || (sex === 'f' ? 'Maria' : 'José');
      const home = k === 0 ? 0 : 1 + ((k - 1) % Math.max(1, v.places.houses.length - 1));   // líder na casa 0; os outros dividem as demais (famílias)
      const resident={ id: `${v.isle}:${k}`, village: v, role, sex, name, home: Math.min(home, v.places.houses.length - 1), seed: (rng() * 0xffffffff) >>> 0,
        weekShift: Math.floor(rng() * 7), slot: k, sheet: `${v.povo}_${sex}`, x: 0, y: 0, state: 'IDLE', hidden: true, face: [0, 1], animT: 0 };
      identityOf(resident);this.npcs.push(resident);
    });
  }
  // pontos de atividade (docs/…6B.docx, item 7), em terra da ilha, alcançáveis
  villagePlaces(v, isle) {
    const W = this.world, T = TS, id = isle.id, cells = [];
    for (let y = isle.ty - 70; y <= isle.ty + 70; y++) for (let x = isle.tx - 70; x <= isle.tx + 70; x++) if (x >= 0 && y >= 0 && x < W.W && y < W.H && W.islet[y * W.W + x] === id) cells.push([x, y]);
    const water = (x, y) => x < 0 || y < 0 || x >= W.W || y >= W.H || W.terrain[y * W.W + x] === TR.WATER;
    const shore = cells.filter(([x, y]) => water(x + 1, y) || water(x - 1, y) || water(x, y + 1) || water(x, y - 1));
    const c = { x: v.x, y: v.y }, pt = ([x, y]) => ({ x: x * T + 16, y: y * T + 22 }), d2 = ([x, y]) => (x * T - c.x) ** 2 + (y * T - c.y) ** 2;
    const nearest = (list, ref = c) => list.reduce((b, q) => (q[0] * T - ref.x) ** 2 + (q[1] * T - ref.y) ** 2 < (b[0] * T - ref.x) ** 2 + (b[1] * T - ref.y) ** 2 ? q : b, list[0]);
    const inland = cells.filter(([x, y]) => !shore.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 4));
    const far = inland.reduce((b, q) => d2(q) > d2(b) ? q : b, inland[0] || cells[0]);
    const houses = v.houses.map(h => ({ ...h, door: { x: h.x, y: h.y + 14 } }));
    const pond = isle.pond ? cells.filter(([x, y]) => Math.abs(x - isle.pond.tx) <= 5 && Math.abs(y - isle.pond.ty) <= 5 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => water(x + a, y + b))) : [];
    const ring = (p, r, n = 6) => { const out = []; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, q = { x: Math.round(p.x + Math.cos(a) * r), y: Math.round(p.y + Math.sin(a) * r * 0.7) }; if (this.npcWalkable(q.x, q.y, id)) out.push(q); } return out.length ? out : [p]; };
    const micro = (p) => { const b = [[28, 0], [-28, 0], [0, 18], [0, -18]].map(([a, b2]) => ({ x: p.x + a, y: p.y + b2 })).find(q => this.npcWalkable(q.x, q.y, id)) || p; return [p, b]; };
    const place = (p, r = 26, n = 6) => { const slots = ring(p, r, n).map(s => ({ ...s, micro: micro(s) })); return { ...p, slots }; };
    const lead = houses[0], farmCell = inland.filter(q => d2(q) > (5 * T) ** 2 && d2(q) < (14 * T) ** 2), fishC = nearest(shore), dockC = nearest(shore, houses[houses.length - 1] || c);
    const P = { houses, meeting_area: place(c, 56, 10), farm: place(pt(farmCell.length ? farmCell[Math.floor(farmCell.length / 2)] : far), 30),
      fishing_spot: place(pt(fishC), 24), dock: place(pt(dockC), 20), hunting_area: place(pt(far), 40), workbench: place({ x: lead.x + 70, y: lead.y + 26 }, 18),
      water_source: place(pt(pond.length ? nearest(pond) : fishC), 20), guard_post: place(pt(nearest(shore, { x: W.start.x, y: W.start.y })), 14) };
    for (const k of Object.keys(P)) if (k !== 'houses') for (const s of P[k].slots) if (!this.npcWalkable(s.x, s.y, id)) Object.assign(s, { x: P[k].x, y: P[k].y });
    // Locais alcançáveis já validados, sem criar edifício ou mudar o gerador.
    P.herb_grove=place(pt(farmCell.length?farmCell[Math.floor(farmCell.length*.65)]:far),24);
    P.clay_bank=place({x:P.water_source.x,y:P.water_source.y},32);
    P.healer_station=place({x:P.meeting_area.x,y:P.meeting_area.y},38,8);
    P.patrol = [P.guard_post, P.meeting_area, P.dock, P.fishing_spot];
    return adaptVillagePlaces(this,v,isle,P);
  }
  npcWalkable(x, y, id) { const W = this.world, tx = Math.floor(x / TS), ty = Math.floor(y / TS); if (!(tx >= 0 && ty >= 0 && tx < W.W && ty < W.H && W.islet[ty * W.W + tx] === id && W.terrain[ty * W.W + tx] !== TR.WATER&&!(W.version===7&&this.tide?.potential(ty*W.W+tx)))) return false;
    const v = this.villages && this.villages.find(q => q.isle === id); if (v) { const b = v._blocked || (v._blocked = this.villageBlocked(v)); if (b.has(ty * W.W + tx)) return false; } return true; }
  // rota navegável entre dois pontos (A* na grade da ilha; casas bloqueiam, exceto a porta); em cache por par
  npcRoute(v, a, b) {
    const rev = this.villageRev(v); if (v._rev !== rev) { v._rev = rev; v.routes.clear(); v._blocked = null; }   // cenário mudou: refaz bloqueios e rotas
    const key = `${Math.round(a.x)},${Math.round(a.y)}|${Math.round(b.x)},${Math.round(b.y)}`; if (v.routes.has(key)) {const hit=v.routes.get(key);v.routes.delete(key);v.routes.set(key,hit);return hit;}   // (null também fica em cache)
    const W = this.world, id = v.isle, blocked = v._blocked || (v._blocked = this.villageBlocked(v));
    const bb = v._bbox || (v._bbox = (() => { let x0 = W.W, y0 = W.H, x1 = 0, y1 = 0; for (let y = 0; y < W.H; y++) for (let x = 0; x < W.W; x++) if (W.islet[y * W.W + x] === id) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      return { x0: x0 - 1, y0: y0 - 1, w: x1 - x0 + 3, h: y1 - y0 + 3 }; })());   // A* só na caixa da ilha (rápido)
    const loc = (x, y) => (Math.floor(y / TS) - bb.y0) * bb.w + (Math.floor(x / TS) - bb.x0), s = loc(a.x, a.y), t = loc(b.x, b.y);
    const glob = (i) => (bb.y0 + Math.floor(i / bb.w)) * W.W + bb.x0 + (i % bb.w);
    const cost = (i) => { const g = glob(i); return (W.islet[g] !== id || W.terrain[g] === TR.WATER || (v.ecology&&this.tide?.potential(g)) || (blocked.has(g) && i !== s && i !== t)) ? Infinity : 1; };
    const tiles = s >= 0 && t >= 0 && s < bb.w * bb.h && t < bb.w * bb.h ? astar(bb.w, bb.h, s, t, cost) : null; let path;
    if(v.routes.size>=256)v.routes.delete(v.routes.keys().next().value);
    if (!tiles || !tiles.length) { v.routes.set(key, null); return null; }          // sem caminho: NÃO existe rota reta (atravessaria água ou casa)
    path = [a]; for (const i of tiles) { const g = glob(i); path.push({ x: (g % W.W) * TS + 16, y: Math.floor(g / W.W) * TS + 22 }); } path.push(b);
    v.routes.set(key, path); return path;
  }
  // revisão do cenário: muda quando um objeto com colisão entra ou sai perto da vila (corta árvore, constrói...). Rotas e bloqueios são refeitos.
  villageRev(v) {                                                                   // só objetos com colisão perto da ilha (barato: a cada 2 s reais no máximo)
    const t = this.time; if (v._revT !== undefined && t - v._revT < 2) return v._revV; v._revT = t;
    const isle = this.world.vilaIsles.find(q => q.id === v.isle); let n = 0, h = 0;
    for (const o of this.index.near(isle.tx * TS - 70 * TS, isle.ty * TS - 70 * TS, isle.tx * TS + 70 * TS, isle.ty * TS + 70 * TS, [])) if (o.collider && !o.village) { n++; h = (h + ((o.x * 31 + o.y) | 0)) | 0; }
    return (v._revV = n * 7919 + h); }
  villageBlocked(v) {
    const W = this.world, out = new Set(), isle = W.vilaIsles.find(q => q.id === v.isle);
    for (const o of this.index.near(isle.tx * TS - 70 * TS, isle.ty * TS - 70 * TS, isle.tx * TS + 70 * TS, isle.ty * TS + 70 * TS, [])) {       // árvores, pedras, construções do jogador
      if (!o.collider || o.village || o.type === 'canoe' || o.type === 'paddle') continue; const c = o.collider;
      for (let y = Math.floor(c.y / TS); y <= Math.floor((c.y + c.h) / TS); y++) for (let x = Math.floor(c.x / TS); x <= Math.floor((c.x + c.w) / TS); x++) out.add(y * W.W + x); }
    for (const h of v.houses) { const c=OBJECT_DEFS[h.type]?.collider||{w:84,h:20},cx=h.x+(c.dx||0),cy=h.y+(c.dy||0);
      for (let y = Math.floor((cy-c.h) / TS); y <= Math.floor((cy-1) / TS); y++) for (let x = Math.floor((cx-c.w/2) / TS); x <= Math.floor((cx+c.w/2-1) / TS); x++) out.add(y * W.W + x);
      out.delete(Math.floor((h.y + 14) / TS) * W.W + Math.floor(h.x / TS)); }   // o tile da porta fica livre
    return out;
  }
  // ---------- ativação (histerese) e atualização ----------
  villageDist(v) { const p = this.player; return Math.hypot(p.x - v.x, p.y - v.y) / TS; }
  npcTerrain(n, x, y) { const W=this.world, tx=Math.floor(x/TS),ty=Math.floor((y-1)/TS);
    return tx>=0&&ty>=0&&tx<W.W&&ty<W.H&&W.islet[ty*W.W+tx]===n.village.isle&&W.terrain[ty*W.W+tx]!==TR.WATER&&!(n.village.ecology&&this.tide?.potential(ty*W.W+tx));
  }
  npcActivation(dt) {
    this._npcT -= dt;
    if (this._npcT > 0) return;
    this._npcT = 0.5;
    for (const v of this.villages) {
      const d=this.villageDist(v);
      if(d<=NPC.ACTIVE)this._npcActive.add(v.isle);
      else if(d>NPC.INACTIVE)this._npcActive.delete(v.isle);
    }
  }
  npcMaterialize(n) {
    const {FOOT_W:w,FOOT_H:h}=CONFIG.PLAYER, physics=this.agentPhysics;
    const valid=(x,y)=>this.npcTerrain(n,x,y);
    const p=physics.materialize(n,n.x,n.y,w,h,valid,this.time,80);
    if(!p)return false;
    n.x=p.x;n.y=p.y;n.hidden=false;physics.set(n,w,h,'npc');return true;
  }
  npcPrepare(dt) {
    this.npcActivation(dt);
    const physics=this.agentPhysics;
    for(const n of this.npcs||[]){
      if(n.departed)continue;
      if(!this._npcActive.has(n.village.isle)){physics.unreserve(n);n._pantryReserved=null;n._help=null;n._invite=null;continue;}
      n.mind ||= npcMind(n);
      if(!n.seen){
        const s=stateAt(n,this.clock.minutes,n.village.places,(a,b)=>this.npcRoute(n.village,a,b));
        Object.assign(n,{x:s.x,y:s.y,hidden:s.hidden,state:s.state,task:s.task,face:s.face,seen:true,_taskKey:null,_goal:null,_nav:null,_avoid:null});
      }
      if(!n.hidden){n._blockedSpawn=!this.npcMaterialize(n);if(n._blockedSpawn)physics.unreserve(n);}else n._blockedSpawn=false;
    }
  }
  npcStep(dt) {
    if(this.cave||!this.agentPhysics)return;
    const physics=this.agentPhysics, nav=this.agentNav, {FOOT_W:w,FOOT_H:h}=CONFIG.PLAYER;
    const now=this.clock.minutes,day=Math.floor(now/1440)+1,m=now%1440;
    const intents=[], frames=[];
    for(const n of this.npcs||[])n._socialReady=false;
    for(const n of this.npcs||[]){
      if(n.departed)continue;
      if(!this._npcActive.has(n.village.isle)||!n.seen||n._blockedSpawn)continue;
      stepRelationshipSignal(n,dt);
      if(n.talking>0){
        n.talking-=dt;n.moving=false;frames.push({n,paused:true});
        // Conversar não cancela um compromisso de abastecimento válido.
        const mind=n.mind,intention=mind?.goal;
        if(mind&&n.village.pantry&&['eat','drink'].includes(intention))
          intents.push({n,mind,v:n.village,intention,supply:true,res:intention==='eat'?'food':'water',paused:true});
        continue;
      }
      const places=n.village.places;
      if(n._taskDay!==day){n._taskDay=day;n._tasks=dayTasks(n,day,places);}
      const tasks=n._tasks;let k=0;while(k+1<tasks.length&&tasks[k+1].t0<=m)k++;
      const routine=tasks[k];
      const mind=n.mind||(n.mind=npcMind(n)), v=n.village;
      v.pantry ||= {food:Math.max(4,v.residents*2),water:Math.max(4,v.residents*3)};
      advanceMind(mind,dt*1440/CONFIG.CLOCK.DAY_SECONDS,{rest:n.hidden&&n.state==='SLEEPING',moving:n.moving});
      const needs=mind.needs;
      // agente humano reage a uma ameaça percebida próxima, não a todos os mobs do mapa
      n._senseT=(n._senseT||0)-dt;
      if(n._senseT<=0&&!n.hidden){
        n._senseT=0.4+(n.seed%5)*0.06;
        const env={dark:this.clock.isNight,rain:!!this.weather?.raining};
        const senses=profileSenses(n,HUMAN_SENSES), radius=160+Math.max(0,Math.ceil((senses.vision-HUMAN_SENSES.vision)*1.25));
        let danger=null;
        for(const b of physics.query({x:n.x-radius,y:n.y-radius,w:radius*2,h:radius*2})){
          const a=b.agent;if(b.kind!=='animal'||(!a.def?.ambush&&!['serpent','bigcat'].includes(a.def?.behavior)))continue;
          const serpent=a.def?.behavior==='serpent';
          const p=perceive(physics.collision,n,a,serpent?profileSenses(n,{...HUMAN_SENSES,vision:92,touch:28}):senses,env);
          if(p&&(!danger||p.distance<danger.distance))danger={...p,kind:a.species};
        }
        if(danger){
          const old=recall(mind,'threat',now);
          if(!old||old.kind!==danger.kind)n._communitySignal={label:'!',until:now+6};
          remember(mind,'threat',danger,now,20);
        }
        if(this.player&&!this.boat?.sailing){
          const p=perceive(physics.collision,n,this.player,senses,{...env,lit:!!(this.lanternOn?.()||this.torch?.left>0)});
          if(p)remember(mind,'player',p,now,90);
        }
        const heard=this.sounds?.hear(physics.collision,n,senses,{rain:env.rain,after:n._heardEvent||0,filter:e=>['tool','bow','impact','rattle','bee_alarm'].includes(e.kind)});
        if(heard){
          n._heardEvent=heard.event;
          if(heard.kind==='rattle'||heard.kind==='bee_alarm'){if(!danger)remember(mind,'threat',sensoryMemory(heard),now,16);}
          else if(heard.strength>.14&&(!recall(mind,'sound',now)||mind.goal!=='investigate'))remember(mind,'sound',sensoryMemory(heard),now,18);
        }
      }
      frames.push({n,places,mind,v,needs,routine,k});
    }
    const rain=!!this.weather?.raining,storm=rain&&(this.weather?.now?.state==='storm'||this.weather?.now?.rain>.8);
    if(this._npcRainSeen===true&&!rain)this._npcRainEnded=now;
    if(rain)this._npcRainEnded=null;
    this._npcRainSeen=rain;
    stepCommunity(frames,physics,now,rain);
    for(const f of frames){
      if(f.paused)continue;
      const {n,places,mind,v,needs,routine,k}=f;
      const sound=recall(mind,'sound',now),threat=reportedDanger(n,now);
      const work=workTask(n,routine,now), job=workJob(n,work.place), load=cargoCount(n);
      const returnCargo=load>0&&canDeliver(n)&&(load>=3||!!n._help||routine.type!=='work'||(job&&!canProduce(n,job,now))||mind.goal==='deliver');
      const cargo=load?workOf(n).cargo:{};
      const rainDelivery=rain&&!storm&&returnCargo&&(
        (cargo.agua||0)>0&&v.pantry.water<Math.max(3,v.residents*(v.ecology?2:1))||
        ((cargo.mandioca||0)+(cargo.peixe||0)+(cargo.carne||0))>0&&v.pantry.food<Math.max(3,v.residents*(v.ecology?1:.65)));
      const allowedSupply=(res,need)=>!rain||!!mind.carry[res]||v.pantry[res]>=1||canEmergencyCollect(need,storm);
      const indoorSupply=(res,need)=>rain&&n.hidden&&need>60&&(mind.carry[res]||v.pantry[res]>=1);
      const choices=[
        {id:'routine',score:rain&&!returnCargo&&rainSubsistence(n,work,storm)?90:44+mind.traits.diligence*6,reason:'agenda da profissão'},
        {id:'deliver',score:rainDelivery?105:(n._help?70:62)+load*3,available:returnCargo,reason:'levar produção à despensa'},
        {id:'assist',score:61,available:!!n._help&&load===0&&!rain,reason:'pedido de ajuda recebido'},
        {id:'visit_friend',score:65,available:!!n._invite&&!rain,reason:'encontro combinado'},
        {id:'investigate',score:51+mind.traits.curiosity*20,available:!!sound&&!n.hidden&&!rain,reason:'barulho inesperado'},
        {id:'shelter',score:rain?76+mind.traits.caution*5:0,available:rain,reason:'chuva'},
        {id:'safety',score:100,urgent:true,available:!!threat,reason:threat?.sense==='report'?'aviso de outro morador':'ameaça percebida'},
        needAction('eat',needs.hunger,{available:needs.hunger>35&&allowedSupply('food',needs.hunger),...(indoorSupply('food',needs.hunger)?{score:95}:{}),reason:'fome: abastecer e comer'}),
        needAction('drink',needs.thirst,{available:needs.thirst>35&&allowedSupply('water',needs.thirst),...(indoorSupply('water',needs.thirst)?{score:95}:{}),reason:'sede: abastecer e beber'}),
        needAction('sleep',needs.fatigue,{available:needs.fatigue>25,reason:'cansaço'}),
        needAction('social',needs.social,{weight:mind.traits.sociability,priority:0,available:needs.social>35&&!n._invite,reason:'companhia'})
      ];
      const decision=choose(mind,choices,{now,margin:7,hold:4+mind.traits.patience*4});
      const intention=decision?.id, supply=intention==='eat'||intention==='drink';
      const res=intention==='eat'?'food':'water';
      if(mind.plan&&mind.plan.goal!==intention){trace(mind,'interrupt',mind.plan.goal,now);mind.plan=null;}
      intents.push({n,places,mind,v,needs,intention,supply,res,routine,work,k,sound});
    }
    // Decidir primeiro, executar depois: os moradores disputam estoque pelo
    // nível de necessidade, não pela ordem em que foram criados no mapa.
    const grants=allocatePantry(intents);
    // Uma porção vista na despensa pode ser disputada. Se perdeu a reserva,
    // não sair em busca de fonte durante trovoada ou chuva sem urgência.
    if(rain)for(const i of intents){
      if(i.paused||!i.supply||i.mind.carry[i.res]||grants.has(i.n))continue;
      const need=i.needs[i.res==='food'?'hunger':'thirst'];
      if(!canEmergencyCollect(need,storm)){i.intention='shelter';i.supply=false;i.mind.plan=null;i.mind.goal='shelter';i.mind.hold=0;}
    }
    for(const i of intents){
      if(i.paused){i.n._pantryReserved=grants.has(i.n)?i.res:null;continue;}
      const {n,places,mind,v,needs,intention,supply,res,routine,work,k,sound}=i;
      let task=intention==='routine'?work:routine;
      if(intention==='routine'&&!rain&&routine.type==='eat'&&householdOf(this,n).length)task={...routine,type:'family'};
      n._pantryReserved=grants.has(n)?res:null;
      if(supply){
        if(mind.plan?.steps[0]==='travel_home'&&!mind.carry[res]&&!n._pantryReserved){
          trace(mind,'replan','despensa sem reserva',now);mind.plan=null;
        }
        supplyPlan(mind,intention,n._pantryReserved?1:0,now);
        const source=['travel_source','collect'].includes(planStep(mind));
        task=source?{place:res==='water'?'water_source':n.role==='pescador'?'fishing_spot':'farm',type:'supply'}:{place:'house:'+n.home,type:intention};
      }else if(intention==='deliver')task={place:'house:'+n.home,type:'carry'};
      else if(intention==='shelter'||intention==='safety'||intention==='sleep')task={place:'house:'+n.home,type:'sleep'};
      else if(intention==='investigate')task={place:routine.place,type:'investigate'};
      else if(intention==='assist')task=helperTask(n)||routine;
      else if(intention==='social'||intention==='visit_friend')task={place:'meeting_area',type:'social'};
      n.task=task;
      let homeTask=task.place==='house:'+n.home&&['sleep','home','eat','drink','carry'].includes(task.type);
      const key=intention&&intention!=='routine'?'need:'+intention+':'+task.place:day+':'+k+':routine:'+task.place+':'+task.type;
      if(n._taskKey!==key){physics.unreserve(n);n._taskKey=key;n._taskElapsed=0;n._produce=0;n._alone=0;n._patrol=0;n._goal=null;n._goalRetry=0;n._nav=null;n._arrived=false;n._planBlocked=0;}
      let to=intention==='visit_friend'&&n._invite?n._invite.point:intention==='investigate'&&sound?{x:sound.x,y:sound.y}:placePoint(n,task.place,places);
      const threat=reportedDanger(n,now);
      // Se a cobra está perto do morador ou da porta, primeiro abre
      // distância. O destino permanece estável enquanto o perigo persiste.
      const fromSnake=!n.hidden&&intention==='safety'&&['jiboia','onca','sucuarana'].includes(threat?.kind);
      if(fromSnake&&(Math.hypot(n.x-threat.x,n.y-threat.y)<58||Math.hypot(to.x-threat.x,to.y-threat.y)<72||n._dangerEscape)){
        const old=n._dangerEscape;
        if(!old||Math.hypot(old.tx-threat.x,old.ty-threat.y)>38||!physics.free(n,old.x,old.y,w,h,(x,y)=>this.npcTerrain(n,x,y),false)){
          let best=null,bd=-Infinity;
          const angle=Math.atan2(n.y-threat.y,n.x-threat.x);
          for(const off of [0,.65,-.65,1.3,-1.3,1.9,-1.9]){
            const q={x:n.x+Math.cos(angle+off)*76,y:n.y+Math.sin(angle+off)*76};
            if(!physics.free(n,q.x,q.y,w,h,(x,y)=>this.npcTerrain(n,x,y),true))continue;
            const d=Math.hypot(q.x-threat.x,q.y-threat.y);if(d<72||d<=bd)continue;
            if(!nav.segment(n,n,q,w,h,(x,y)=>this.npcTerrain(n,x,y)))continue;
            best={...q,tx:threat.x,ty:threat.y};bd=d;
          }
          n._dangerEscape=best;
        }
        if(n._dangerEscape){to=n._dangerEscape;task={place:'safety',type:'avoid'};n.task=task;homeTask=false;}
      }else n._dangerEscape=null;
      if(n.hidden){
        if(homeTask){
          physics.unreserve(n);n.state=task.type==='sleep'?'SLEEPING':task.type==='eat'?'EATING':task.type==='drink'?'DRINKING':'IDLE';
          n.moving=false;
          if(cargoCount(n)){deliver(n);completeHelp(n,frames,now);}
          if(intention==='shelter')repairWork(n,dt);
          if(supply){
            if(planStep(mind)==='travel_home')nextStep(mind,now);
            if(planStep(mind)==='consume'){
              if(!mind.carry[res]&&(!n._pantryReserved||v.pantry[res]<1)){mind.plan=null;continue;}
              mind.plan.elapsed+=dt;
              if(mind.plan.elapsed>=2){
                if(mind.carry[res])mind.carry[res]=0;else v.pantry[res]--;
                const need=res==='food'?'hunger':'thirst';
                needs[need]=Math.max(0,needs[need]-(res==='food'?45:50));
                finishPlan(mind,now);
              }
            }
          }
          continue;
        }
        if(!this.npcMaterialize(n))continue;
      }
      let goal=to;
      if(task.patrol){goal=places.patrol[n._patrol%places.patrol.length];}
      else if(task.type==='work'&&!workJob(n,task.place)&&to.micro&&n._taskElapsed%40>=14&&n._taskElapsed%40<36)goal=to.micro[1]||to;
      const valid=(x,y)=>this.npcTerrain(n,x,y);
      // Destino dinâmico: se o local está ocupado, aproxima-se de uma vaga livre.
      n._goalRetry=(n._goalRetry||0)-dt;
      const changed=n._goalSource!==goal.x+','+goal.y;
      const invalid=n._goal&&(!physics.free(n,n._goal.x,n._goal.y,w,h,valid,false)||!physics.goalFree(n,n._goal.x,n._goal.y,w,h));
      if(n._goal&&!invalid&&!physics.reservations.has(n))physics.reserve(n,n._goal.x,n._goal.y,w,h);
      if(changed||invalid||(!n._goal&&n._goalRetry<=0)||(n._nav?.failures>=2&&n._goalRetry<=0)){
        n._goalSource=goal.x+','+goal.y;n._goalRetry=3;
        const failed=!changed&&!invalid&&n._nav?.failures>=2?n._goal:null;
        physics.unreserve(n);
        n._goal=physics.findFree(n,goal.x,goal.y,w,h,(x,y)=>valid(x,y)&&physics.goalFree(n,x,y,w,h)&&(!failed||Math.hypot(x-failed.x,y-failed.y)>12),homeTask?16:40);
        if(n._goal)physics.reserve(n,n._goal.x,n._goal.y,w,h);
        n._nav=null;
      }
      const failed=()=>{if(!supply)return;n._planBlocked=(n._planBlocked||0)+dt;
        if(n._planBlocked>6){abandonPlan(mind,now,20,'destino inacessível');physics.unreserve(n);n._goal=null;n._nav=null;n._planBlocked=0;}};
      if(!n._goal){n.state='IDLE';n.moving=false;failed();continue;}
      const d=Math.hypot(n._goal.x-n.x,n._goal.y-n.y);
      if(d>3){
        const ox=n.x,oy=n.y;
        const targetSpeed=npcPace(n,task,{cargo:cargoCount(n),fatigue:mind.needs.fatigue,urgent:intention==='assist',danger:intention==='safety'});
        n._pace=easedNpcPace(n.moving?n._pace:0,targetSpeed,d,dt);
        const moved=nav.move(n,n._goal,n._pace,dt,w,h,valid);
        n.moving=moved>0.02;n.state=n.moving?((cargoCount(n)>0||(supply&&mind.carry[res]&&task.type!=='supply'))?'CARRYING':'WALKING'):'IDLE';
        n._produce=0;
        if(supply&&planStep(mind)==='collect'&&mind.plan.elapsed>0)mind.plan.elapsed=0;
        if(n.moving)n._planBlocked=0;else if(!['planning','yield','waiting'].includes(n._nav?.status))failed();
        if(n.moving){n.face=[n.x-ox,n.y-oy];n.stepAcc=(n.stepAcc||0)+moved;this.sounds?.moved(n,n.x-ox,n.y-oy,'step',12,55);}
        n._arrived=false;
      }else{
        n._arrived=true;n.moving=false;n._planBlocked=0;n._taskElapsed+=dt;
        if(homeTask&&Math.hypot(n.x-to.x,n.y-to.y)<=20){n.hidden=true;physics.remove(n);physics.unreserve(n);if(cargoCount(n)){deliver(n);completeHelp(n,frames,now);}n.state=task.type==='sleep'?'SLEEPING':task.type==='eat'?'EATING':task.type==='drink'?'DRINKING':'IDLE';}
        else if(supply&&task.type==='supply'){
          n.state='WORKING';
          if(planStep(mind)==='travel_source')nextStep(mind,now);
          if(planStep(mind)==='collect'){
            mind.plan.elapsed+=dt;
            if(mind.plan.elapsed>=4){if(collectForNeed(n,task.place,now)){mind.carry[res]=1;nextStep(mind,now);}else {abandonPlan(mind,now,15,'fonte em renovação');physics.unreserve(n);}}
          }
        }
        else if(task.type==='investigate'){n.state='IDLE';n.face=[sound.x-n.x||1,sound.y-n.y];if(n._taskElapsed>=1.5){delete mind.memory.sound;mind.hold=0;}}
        else if(task.patrol){n.state='IDLE';if(n._taskElapsed>=8){n._patrol++;n._taskElapsed=0;n._goal=null;}}
        else {
          n.state=task.type==='work'?'WORKING':'IDLE';
          n._socialReady=task.type==='social'||task.type==='family';
          if(task.type==='repair'||task.type==='work'&&task.place==='workbench'&&n.role!=='artesao'){
            n.state='WORKING';repairWork(n,dt);
          }else if(task.type==='work'){
            const job=workJob(n,task.place);
            if(job&&canProduce(n,job,now)){
              toolForJob(n,job);n._produce=(n._produce||0)+dt;
              if(n._produce>=workSeconds(job,n)){n._produce=0;if(produce(n,job,now))trace(mind,'work',cargoLabel(n),now);}
            }else if(job){n.state='IDLE';n._produce=0;}
          }
          if(Math.hypot(goal.x-n.x,goal.y-n.y)>4)n.face=[goal.x-n.x,goal.y-n.y];}
      }
      n.animT+=dt;
    }
    this._socialPairs=stepSocial((this.npcs||[]).filter(n=>!n.departed),physics,dt,now,this._socialPairs);
    this.npcAmbientSpeech(physics,now);
    // Refeição na porta da casa: só quando dois conviventes realmente chegam,
    // e sem tocar as unidades reservadas para os planos de fome.
    const reservedFood=new Map();
    for(const f of intents)if(f.res==='food'&&grants.has(f.n))reservedFood.set(f.v,(reservedFood.get(f.v)||0)+1);
    for(const pair of this._socialPairs)shareFamilyMeal(pair,now,reservedFood.get(pair.a.village)||0);
    for(const {n,mind,intention} of intents){
      if(!n._socialReady||intention!=='social')continue;
      // Um encontro concluído tem intervalo antes de outra conversa.
      // Não ficar indefinidamente parado quando não há parceiro disponível.
      n._alone=n._socialPartner?0:(n._alone||0)+dt;
      if(mind.needs.social<35){mind.goal='routine';mind.hold=0;n._alone=0;}
      else if(n._alone>=8){abandonPlan(mind,now,30,'sem companhia');physics.unreserve(n);n._alone=0;}
    }
  }
  // Ouvimos apenas um par real por vez nas proximidades. Não pausa a partida.
  npcAmbientSpeech(physics,now){
    if(this._ambientPair&&!this._socialPairs.includes(this._ambientPair)){this._ambientPair=null;this._ambientAfter=this.time+5;}
    if(this._ambientPair||this.time<(this._ambientAfter||0)||this.dialog?.isOpen||this.menu?.open)return;
    const p=this.player;
    const candidates=this._socialPairs.filter(q=>!q.spoken&&q.elapsed<.7&&[q.a,q.b].every(n=>Math.hypot(n.x-p.x,n.y-p.y)<120&&lineOfSight(physics.collision,p.x,p.y-8,n.x,n.y-2)));
    const pair=candidates.sort((a,b)=>Math.hypot(a.a.x-p.x,a.a.y-p.y)-Math.hypot(b.a.x-p.x,b.a.y-p.y))[0];
    if(!pair)return;
    pair.spoken=true;pair.dialogue=selectSocialDialogue(this,pair);
    if(pair.dialogue)this._ambientPair=pair;
  }
  drawNpcConversation(ctx,camX,camY,vw,vh){
    const q=this._ambientPair,d=q?.dialogue,p=this.player;
    if(!d||!this._socialPairs.includes(q)||this.dialog?.isOpen||this.menu?.open||this.cave||[d.a,d.b].some(n=>n.hidden||n._blockedSpawn||Math.hypot(n.x-p.x,n.y-p.y)>=120||!lineOfSight(this.collision,p.x,p.y-8,n.x,n.y-2)))return;
    const width=Math.min(204,vw-12);if(width<75)return;
    ctx.save();ctx.font='8px monospace';ctx.textAlign='left';
    const lines=[];
    for(const [n,t] of [[d.a,d.text],[d.b,d.reply]]){
      const words=(n.name+': '+t).split(' ');let line='';
      for(const word of words){const next=line?line+' '+word:word;if(line&&ctx.measureText(next).width>width-12){lines.push(line);line=word;}else line=next;}
      if(line)lines.push(line);
    }
    const h=lines.length*10+10,x=Math.max(camX+6,Math.min(camX+vw-width-6,(d.a.x+d.b.x)/2-width/2)),y=Math.max(camY+6,Math.min(camY+vh-h-6,Math.min(d.a.y,d.b.y)-55-h));
    ctx.fillStyle='rgba(24,18,12,.94)';ctx.fillRect(x,y,width,h);ctx.strokeStyle='#927653';ctx.strokeRect(x+.5,y+.5,width-1,h-1);
    ctx.fillStyle='#f3e9d8';lines.forEach((line,i)=>ctx.fillText(line,x+6,y+11+i*10));ctx.restore();
  }
  // entidades para desenhar (mesma ordenação dos animais)
  npcVisible(x0, y0, x1, y1) { const out = []; if (this.cave || !this.npcs) return out;
    for (const n of this.npcs) if (!n.departed && !n.hidden && !n._blockedSpawn && this._npcActive.has(n.village.isle) && n.x > x0 - 40 && n.x < x1 + 40 && n.y > y0 && n.y < y1 + 80) out.push(n); return out; }
  npcDir(n) {
    const [dx,dy]=n.face||[0,1],ax=Math.abs(dx),ay=Math.abs(dy);
    if(ax+ay<.001)return n._drawDir||'down';
    const old=n._drawDir, horizontal=old==='left'||old==='right';
    const side=old&&n.moving?(horizontal?ax>=ay*.78:ax>ay*1.28):ax>ay;
    return n._drawDir=side?(dx>0?'right':'left'):(dy<0?'up':'down');
  }
  drawHealerGear(ctx,n,dir,py){
    const im=this.assets.npc_healer_gear;if(n.role!=='curandeiro'||!im)return;
    const col=['indigena','quilombola','ribeirinho'].indexOf(n.village.povo)*2+(n.sex==='m'?1:0);
    if(col<0)return;
    const row=dir==='down'?0:dir==='up'?1:2, y=py+19, x=Math.round(n.x)-10;
    if(dir==='right'){ctx.save();ctx.translate(Math.round(n.x)+10,y);ctx.scale(-1,1);ctx.drawImage(im,col*24,row*28,24,28,0,0,20,25);ctx.restore();}
    else ctx.drawImage(im,col*24,row*28,24,28,x,y,20,25);
  }
  drawNpc(ctx, n) {
    const a = this.assets, S = NPC_SPRITES, [cw, ch] = S.cell, [ax, ay] = S.anchor, {width:dw,height:dh,anchorX,anchorY}=NPC_BODY, px = Math.round(n.x - anchorX), py = Math.round(n.y - anchorY);
    const sig=n._communitySignal;
    if(!this.dialog?.isOpen)drawRelationshipSignal(ctx,n._relationshipSignal,n.x,py-(sig&&sig.until>this.clock.minutes?12:0));
    if(sig&&sig.until>this.clock.minutes){ctx.save();ctx.fillStyle='rgba(27,22,14,.9)';ctx.fillRect(Math.round(n.x)-6,py-12,12,11);ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillStyle=sig.label==='!'?'#ffbf73':'#e0eccf';ctx.fillText(sig.label,Math.round(n.x),py-3);ctx.restore();}
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(n.x, n.y - 2, NPC_BODY.shadowX, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    const place = n.task ? n.task.place.replace(/:\d+/, '') : '', row0 = ACTIVITY_ANIM[place];
    if (n.state === 'WORKING' && row0 !== undefined && (CAN_ANIM[n.role] || []).includes(place)) { const im = a[`npc_${n.sheet}_work`]; if (im) { const row = row0, f = Math.floor(n.animT * 4) % 3, left = n.face[0] < 0;
      if (left) { ctx.save(); ctx.translate(px + dw, py); ctx.scale(-1, 1); ctx.drawImage(im, f * cw, row * ch, cw, ch, 0, 0, dw, dh); ctx.restore(); } else ctx.drawImage(im, f * cw, row * ch, cw, ch, px, py, dw, dh); this.drawHealerGear(ctx,n,left?'left':'right',py);return; } }
    const im = a[`npc_${n.sheet}_walk`]; if (!im) return; const row = S.walk.rows[this.npcDir(n)];
    const sd = (this.npcDir(n) === 'left' || this.npcDir(n) === 'right') ? 9.5 : 10.5;                           // px por quadro da sequência (mesmos valores do jogador)
    const col = n.moving !== false && (n.state === 'WALKING' || n.state === 'CARRYING') ? S.walk.steps[Math.floor((n.stepAcc || 0) / sd) % 4] : S.walk.idle;
    ctx.drawImage(im, col * cw, row * ch, cw, ch, px, py, dw, dh);this.drawHealerGear(ctx,n,this.npcDir(n),py);
    if (cargoCount(n)||n.state === 'CARRYING') { ctx.fillStyle = '#8a5a2b'; ctx.fillRect(Math.round(n.x) - 6, py + 22, 12, 8); ctx.fillStyle = '#c99a5b'; ctx.fillRect(Math.round(n.x) - 5, py + 22, 10, 2);
      const good=Object.keys(workOf(n).cargo)[0], icon=a.itemIcons?.[GOODS[good]?.icon];if(icon)ctx.drawImage(icon,Math.round(n.x)-4,py+17,8,8);
    }else if(n.state==='WALKING'||n.state==='WORKING'){
      const tool=(n.task?.type==='work'||n.task?.type==='supply')?workTool(n,n.task?.place):n.task?.type==='repair'?Object.keys(workOf(n).tools).sort((a,b)=>n.work.tools[a]-n.work.tools[b])[0]:null,icon=a.itemIcons?.[tool],dir=this.npcDir(n);
      if(icon){ctx.save();ctx.translate(Math.round(n.x)+(dir==='left'?-8:8),py+29);if(dir==='left')ctx.scale(-1,1);ctx.drawImage(icon,-4,-8,12,12);ctx.restore();}
    }   // cesto (provisório, por código)
  }
  // ---------- conversa ----------
  npcNear(x, y, r) { let best = null, bd = r; for (const n of this.npcs || []) { if (n.departed || n.hidden || n._blockedSpawn || !this._npcActive.has(n.village.isle)) continue; const d = Math.hypot(n.x - x, n.y - y); if (d < bd) { bd = d; best = n; } } return best ? { target: best, dist: bd } : null; }
  npcLabel(n) { return `${n.name}, ${n.sex === 'f' ? ROLES[n.role].fem : ROLES[n.role].label}`; }
  villageContact(n){return !n.departed&&!n.hidden&&!n._blockedSpawn&&!this.cave&&this._npcActive.has(n.village.isle)&&Math.hypot(this.player.x-n.x,this.player.y-n.y)<=44&&lineOfSight(this.collision,this.player.x,this.player.y-10,n.x,n.y-2);}
  interactNpc(n){if(!this.villageContact(n))return this.talkTo(n);if(n.role==='lider')return this.villageMenu(n);if(n.role==='curandeiro')return n.village.ecology&&!this.healerAvailable(n)?this.talkTo(n):this.healerMenu(n);if(ingredientOffers(n).length)return this.professionMenu(n);return this.talkTo(n);}
  healerAvailable(n){return this.villageContact(n)&&!['FLEEING','ALERT','FIGHTING'].includes(n.state)&&(!n.mind||!reportedDanger(n,this.clock.minutes))&&(n.role==='curandeiro'||n.role==='lider'&&!this.npcs.some(x=>x.village===n.village&&x.role==='curandeiro'&&!x.departed&&(!n.village.ecology||!x._blockedSpawn&&!x.hidden&&!['FLEEING','ALERT','FIGHTING'].includes(x.state)&&(!x.mind||!reportedDanger(x,this.clock.minutes)))));}
  teacherAvailable(n){return n.role==='lider'&&this.villageContact(n)&&(!n.village.ecology||!['FLEEING','ALERT','FIGHTING'].includes(n.state)&&(!n.mind||!reportedDanger(n,this.clock.minutes)));}
  legendTeachingMenu(n,page=0){
    if(!this.teacherAvailable(n))return false;
    const list=n.village.ecology?[...LEARNED_LEGENDS].sort((a,b)=>Number(teachingPreference(this,n,b))-Number(teachingPreference(this,n,a))):LEARNED_LEGENDS, pages=Math.ceil(list.length/3);page=(page+pages)%pages;
    const opts=list.slice(page*3,page*3+3).map(k=>({label:LEGENDS[k].label, hint:this.legends.knows(k)?'Conhecida':n.village.ecology?(teachingPreference(this,n,k)?'Tradição local':'Ensino alternativo'):'Ver condições',run:()=>this.legendTeachingDetail(n,k,page)}));
    opts.push({label:'Mais →',hint:(page+1)+'/'+pages,run:()=>this.legendTeachingMenu(n,page+1)},{label:'Voltar',run:()=>this.villageMenu(n)});
    this.menu.show('Aprender lendas',opts);this.menu.kind='village';return true;
  }
  legendTeachingDetail(n,k,page){
    if(!this.teacherAvailable(n))return false;const q=teachingQuote(this,n,k);
    const price=q.ok?Object.entries(q.give).map(([it,a])=>a+' '+ITEMS[it].label).join(' + ')||'Sem cobrança':q.why;
    this.menu.show(LEGENDS[k].label,[{label:price,disabled:true},{label:'Aprender',disabled:!q.ok,run:()=>{if(!this.teacherAvailable(n))return;const r=learnFromLeader(this,n,k);if(r.ok){this.mark('lenda_ensinada');if(LEARNED_LEGENDS.every(x=>this.legends.knows(x)))this.mark('lendas_todas');this.handSync();this.toast('Aprendeu: '+LEGENDS[k].label,3);}else this.toast(r.why,3);this.legendTeachingMenu(n,page);}},{label:'Voltar',run:()=>this.legendTeachingMenu(n,page)}]);this.menu.kind='village';return true;
  }
  professionMenu(n){
    if(!this.villageContact(n))return false;
    this.menu.show(this.npcLabel(n),[{label:'Conversar',run:()=>this.talkTo(n)},{label:'Ingredientes do ofício',run:()=>this.ingredientMenu(n)}]);this.menu.kind='village';return true;
  }
  ingredientMenu(n){
    if(!this.villageContact(n))return false;
    const opts=ingredientOffers(n).map(o=>{const q=ingredientQuote(n,this.items,o);return {label:'Receber '+ITEMS[o.item].label.toLowerCase(),hint:q.ok?o.qty+' '+ITEMS[o.pay].label:q.why,disabled:!q.ok,run:()=>{if(!this.villageContact(n))return;const r=exchangeIngredient(n,this.items,o);if(r.ok){this.mark('comunidade_troca');recordIdentityEvent(n,'trade_completed',this.clock.minutes);this.handSync();}this.toast(r.ok?'Troca concluída.':r.why,2);this.ingredientMenu(n);}};});
    opts.push({label:'Voltar',run:()=>n.role==='curandeiro'?this.healerMenu(n):this.professionMenu(n)});this.menu.show('Ingredientes do ofício',opts);this.menu.kind='village';return true;
  }
  healerMenu(n){
    if(!this.healerAvailable(n)){this.toast('O curandeiro está indisponível.',2);return false;}
    const opts=[{label:'Conversar',run:()=>this.talkTo(n)},{label:'Preparar uma lenda',run:()=>this.healerLegendMenu(n) }];
    if(n.role==='curandeiro')opts.push({label:'Ingredientes do ofício',run:()=>this.ingredientMenu(n)});
    opts.push({label:'Aplicar cataplasma (1 da mochila)',disabled:!(this.vitals.poison>0&&this.items.cataplasma>0),run:()=>{if(!this.healerAvailable(n)||!(this.items.cataplasma>0)||!this.vitals.applyPoultice())return;if(--this.items.cataplasma===0)delete this.items.cataplasma;this.handSync();this.toast('Cataplasma aplicado.',2);}});
    if(n.role==='lider')opts.push({label:'Voltar',run:()=>this.villageMenu(n)});
    this.menu.show(this.npcLabel(n),opts);this.menu.kind='village';return true;
  }
  healerLegendMenu(n,page=0){
    if(!this.healerAvailable(n))return false;const list=Object.keys(LEGENDS).filter(k=>this.legends.knows(k)),pages=Math.ceil(list.length/4);page=(page+pages)%pages;
    const opts=list.slice(page*4,page*4+4).map(k=>({label:LEGENDS[k].label,run:()=>this.healerTierMenu(n,k,page)}));
    if(pages>1)opts.push({label:'Mais →',hint:(page+1)+'/'+pages,run:()=>this.healerLegendMenu(n,page+1)});
    opts.push({label:'Voltar',run:()=>this.healerMenu(n)});this.menu.show('Preparação assistida',opts);this.menu.kind='village';return true;
  }
  healerTierMenu(n,k,page){
    if(!this.healerAvailable(n))return false;
    const opts=Object.keys(TIERS).map(t=>{const q=this.legendCan(k,t,n);return {label:TIERS[t].label,hint:q.ok?'Preparar':q.why,disabled:!q.ok,run:()=>{if(this.makeLegend(k,t,n))return;this.healerTierMenu(n,k,page);}};});
    opts.push({label:'Voltar',run:()=>this.healerLegendMenu(n,page)});this.menu.show(LEGENDS[k].label,opts);this.menu.kind='village';return true;
  }
  villageMenu(n){
    if(!this.villageContact(n))return false;
    this.menu.show(n.village.name,[
      {label:'Conversar',run:()=>this.talkTo(n)},
      {label:'Situação da vila',run:()=>this.villageReport(n)},
      {label:'Doar recursos',run:()=>this.villageDonationMenu(n)},
      {label:'Trocar recursos',run:()=>this.villageTradeMenu(n)},
      {label:'Aprender lendas',disabled:!this.teacherAvailable(n),run:()=>this.legendTeachingMenu(n)},
      ...(this.healerAvailable(n)?[{label:'Preparo assistido (apoio)',run:()=>this.healerMenu(n)}]:[])
    ]);this.menu.kind='village';return true;
  }
  villageReport(n){
    if(!this.villageContact(n))return false;
    const v=n.village,s=societyOf(v,this.clock.minutes),p=pantryOf(v);
    const status=s.prosperity>=70?'próspera':s.prosperity<=30?'em dificuldade':'estável';
    const eco=v.ecology?' Bioma: '+v.ecology.label+'. Água: '+({fresh:'fonte doce',rain:'reserva de chuva',melt:'reserva de degelo'}[v.ecology.water])+'.':'';
    this.dialog.show(v.name,'A comunidade está '+status+' ('+s.prosperity+'/100). Moradores: '+v.residents+'. Alimento: '+Math.floor(p.food)+'; água: '+Math.floor(p.water)+'; fibra: '+(v.materials?.fibra||0)+'; corda: '+(v.materials?.corda||0)+'. Reputação: '+reputationLabel(v,this.clock.minutes)+' ('+s.reputation+'/100). '+(s.lastEvent||'')+eco);return true;
  }
  villageDonationMenu(n,page=0){
    if(!this.villageContact(n))return false;
    const list=donationOptions(n.village,this.items),pages=Math.max(1,Math.ceil(list.length/4));page=(page+pages)%pages;
    const opts=list.slice(page*4,page*4+4).map(o=>({label:ITEMS[o.item].label,disabled:!o.enabled,run:()=>{if(!this.villageContact(n))return;const r=donate(n.village,this.items,o.item,this.clock.minutes);if(r.ok){this.mark?.('comunidade_doacao');recordIdentityEvent(n,'donation_received',this.clock.minutes);this.handSync();this.toast('Doação entregue'+(r.rep?' · reputação +'+r.rep:'')+'.',2);}else this.toast(r.why,2);this.villageDonationMenu(n,page);}}));
    if(!opts.length)opts.push({label:'Sem itens para doar',disabled:true});
    if(pages>1)opts.push({label:'Mais →',hint:(page+1)+'/'+pages,run:()=>this.villageDonationMenu(n,page+1)});
    opts.push({label:'Voltar',run:()=>this.villageMenu(n)});this.menu.show('Doar 1 unidade',opts);this.menu.kind='village';return true;
  }
  villageTradeMenu(n){
    if(!this.villageContact(n))return false;
    const opts=recipes(n.village,this.clock.minutes).map(r=>{
      const q=tradeQuote(n.village,this.items,r.id,this.clock.minutes);
      return {label:r.label,hint:q.ok?Object.entries(r.give).map(([k,v])=>v+' '+ITEMS[k].label.toLowerCase()).join(' + '):q.why,disabled:!q.ok,run:()=>{if(!this.villageContact(n))return;const t=trade(n.village,this.items,r.id,this.clock.minutes);if(t.ok){this.mark?.('comunidade_troca');recordIdentityEvent(n,'trade_completed',this.clock.minutes);}this.handSync();this.toast(t.ok?'Troca concluída.':t.why,2);this.villageTradeMenu(n);}};
    });
    opts.push({label:'Voltar',run:()=>this.villageMenu(n)});this.menu.show('Trocas da vila',opts);this.menu.kind='village';return true;
  }
  talkTo(n) {
    const p=this.player, now=this.clock.minutes;
    n.face=[p.x-n.x,p.y-n.y];n.talking=4;
    n.mind ||= npcMind(n);const mind=n.mind;
    const met=this.villageSaved.met ||= new Set(), known=met.has(n.id);
    remember(mind,'player',{x:p.x,y:p.y},now,1440);
    const previousContact=n.social?.player?.last??null;
    const encounter=talkWithPlayer(n,now),recognized=known||encounter.known;
    recordPlayerEncounter(n,now,{known:recognized,fresh:encounter.fresh});
    let line=null,urgentContexts=[];
    const danger=reportedDanger(n,now);
    // Só um contexto por conversa. A urgência não é mascarada por uma
    // saudação, e não inventa testemunhas, locais ou eventos.
    if(danger){
      const r=danger.sense==='report'?recall(mind,'reportedThreat',now):null,sender=r&&(this.npcs||[]).find(q=>q.id===r.reporter);
      const warning=({jiboia:'uma jiboia',onca:'uma onça',sucuarana:'uma suçuarana',cascavel:'uma cascavel',escorpiao:'um escorpião',abelhas:'abelhas agitadas',bee_alarm:'abelhas agitadas'})[danger.kind]||'um perigo';
      line=sender?sender.name+' avisou sobre '+warning+' por perto. Melhor dar espaço.':
        'Há sinal de '+warning+' por perto. Vamos manter distância.';
      n.talking=0;
    }else if(n._help){
      const sender=(this.npcs||[]).find(q=>q.id===n._help.from&&!q.departed);
      urgentContexts=['helping_neighbor'];line='Estou ajudando'+(sender?' '+sender.name:' a vila')+' a buscar '+(n._help.resource==='water'?'água':'alimento')+'.';
    }else if(n._invite){
      const friend=(this.npcs||[]).find(q=>q.id===n._invite.partner&&!q.departed);
      if(friend){urgentContexts=['arranged_meeting'];line='Combinei de conversar com '+friend.name+'.';}
    }
    if(!line){
      if(this.weather?.raining){urgentContexts=['rain'];line=this.weather.now?.snow?'Está nevando. Melhor procurar abrigo.':'Está chovendo. Melhor procurar abrigo.';}
      else if(mind.needs.thirst>75){urgentContexts=['thirsty'];line='Preciso buscar água daqui a pouco.';}
      else if(mind.needs.hunger>75){urgentContexts=['hungry'];line='Preciso passar em casa para comer.';}
      else if(mind.needs.fatigue>75){urgentContexts=['tired'];line='Preciso descansar um pouco.';}
      else if(n.role==='curandeiro'&&n._careAgain>now&&n._careAgain-now>=18){urgentContexts=['care_just_completed'];line='Acabei de oferecer água a um morador que estava com sede.';}
      else if(cargoCount(n)){urgentContexts=['carrying_resources'];line='Estou levando '+cargoLabel(n)+' para a comunidade.';}
      else if(n._knownStock&&now-n._knownStock.at<60&&n._knownStock.food<3&&n.village.pantry?.food<3){urgentContexts=['food_stock_low'];line='Estamos com pouco alimento guardado.';}
      else if(n._knownStock&&now-n._knownStock.at<60&&n._knownStock.water<3&&n.village.pantry?.water<3){urgentContexts=['water_stock_low'];line='Estamos com pouca água guardada.';}
    }
    line=selectPlayerDialogue(this,n,{known:recognized,encounter,previousContact,danger,urgentContexts})||line;
    const title=this.npcLabel(n)+' — '+n.village.name;
    // Aviso urgente continua disponível sem travar o jogador numa resposta.
    if(danger)this.dialog.show(title,line);
    else{
      const kind=npcResponseContext({known:recognized,danger,urgentContexts,selectedContext:n._playerDialogueContext,line});
      const scene=npcResponseScene(n,kind,line,now);
      this.dialog.showChoices(title,scene,choice=>{
        // Um diálogo aberto pela interação real só resolve no mesmo morador.
        if(n.departed||!this.npcs.includes(n))return false;
        const result=resolveNpcResponse(n,scene,choice,this.clock.minutes);if(!result)return false;
        n._relationshipSignal=makeRelationshipSignal(result.affinity);
        if(relationshipStage(n,true)==='trusted_friend')this.mark?.('comunidade_amizade');
        return result.reply;
      });
    }
    if(!known){met.add(n.id);this.gain('exploracao',3);this.mark?.('comunidade_visita');}if(relationshipStage(n,true)==='trusted_friend')this.mark?.('comunidade_amizade');
    return true;
  }
}
export { SEX_WORD };
