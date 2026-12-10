import { stepSocial, talkWithPlayer, relation } from '../systems/npcSocial.js';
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
import { makeMind, advanceMind, choose, remember, recall, needAction, supplyPlan, planStep, nextStep, finishPlan, abandonPlan, trace } from '../systems/agentMind.js';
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
  initNpcs() { this.npcs = []; for (const v of this.villages || []) this.populateVillage(v); this._npcActive = new Set(); this._npcT = 0; this._socialPairs = []; }
  // ---------- geração (identidade e lugares) ----------
  populateVillage(v) {
    const W = this.world, isle = W.vilaIsles.find(q => q.id === v.isle), rng = mulberry32(streamSeed(W.key || W.code, 'moradores-' + v.isle));
    v.places = this.villagePlaces(v, isle); v.routes = new Map();
    const n = v.residents, roles = ['lider', ...PROFILES[v.povo]].slice(0, n), names = { f: [...FIRST[v.povo].f], m: [...FIRST[v.povo].m] };
    const sexes = roles.map(r => r === 'morador' ? null : (rng() < FEM_SHARE[r][v.povo] ? 'f' : 'm'));
    roles.forEach((r, k) => { if (r !== 'morador') return; const f = sexes.filter(x => x === 'f').length, m = sexes.filter(x => x === 'm').length;
      sexes[k] = f < m ? 'f' : m < f ? 'm' : (rng() < FEM_SHARE.morador[v.povo] ? 'f' : 'm'); });
    roles.forEach((role, k) => {
      const sex = sexes[k], list = names[sex], name = list.splice(Math.floor(rng() * list.length), 1)[0] || (sex === 'f' ? 'Maria' : 'José');
      const home = k === 0 ? 0 : 1 + ((k - 1) % Math.max(1, v.places.houses.length - 1));   // líder na casa 0; os outros dividem as demais (famílias)
      this.npcs.push({ id: `${v.isle}:${k}`, village: v, role, sex, name, home: Math.min(home, v.places.houses.length - 1), seed: (rng() * 0xffffffff) >>> 0,
        weekShift: Math.floor(rng() * 7), slot: k, sheet: `${v.povo}_${sex}`, x: 0, y: 0, state: 'IDLE', hidden: true, face: [0, 1], animT: 0 });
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
    P.patrol = [P.guard_post, P.meeting_area, P.dock, P.fishing_spot];
    return P;
  }
  npcWalkable(x, y, id) { const W = this.world, tx = Math.floor(x / TS), ty = Math.floor(y / TS); if (!(tx >= 0 && ty >= 0 && tx < W.W && ty < W.H && W.islet[ty * W.W + tx] === id && W.terrain[ty * W.W + tx] !== TR.WATER)) return false;
    const v = this.villages && this.villages.find(q => q.isle === id); if (v) { const b = v._blocked || (v._blocked = this.villageBlocked(v)); if (b.has(ty * W.W + tx)) return false; } return true; }
  // rota navegável entre dois pontos (A* na grade da ilha; casas bloqueiam, exceto a porta); em cache por par
  npcRoute(v, a, b) {
    const rev = this.villageRev(v); if (v._rev !== rev) { v._rev = rev; v.routes.clear(); v._blocked = null; }   // cenário mudou: refaz bloqueios e rotas
    const key = `${Math.round(a.x)},${Math.round(a.y)}|${Math.round(b.x)},${Math.round(b.y)}`; if (v.routes.has(key)) return v.routes.get(key);   // (null também fica em cache)
    const W = this.world, id = v.isle, blocked = v._blocked || (v._blocked = this.villageBlocked(v));
    const bb = v._bbox || (v._bbox = (() => { let x0 = W.W, y0 = W.H, x1 = 0, y1 = 0; for (let y = 0; y < W.H; y++) for (let x = 0; x < W.W; x++) if (W.islet[y * W.W + x] === id) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      return { x0: x0 - 1, y0: y0 - 1, w: x1 - x0 + 3, h: y1 - y0 + 3 }; })());   // A* só na caixa da ilha (rápido)
    const loc = (x, y) => (Math.floor(y / TS) - bb.y0) * bb.w + (Math.floor(x / TS) - bb.x0), s = loc(a.x, a.y), t = loc(b.x, b.y);
    const glob = (i) => (bb.y0 + Math.floor(i / bb.w)) * W.W + bb.x0 + (i % bb.w);
    const cost = (i) => { const g = glob(i); return (W.islet[g] !== id || W.terrain[g] === TR.WATER || (blocked.has(g) && i !== s && i !== t)) ? Infinity : 1; };
    const tiles = s >= 0 && t >= 0 && s < bb.w * bb.h && t < bb.w * bb.h ? astar(bb.w, bb.h, s, t, cost) : null; let path;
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
    for (const h of v.houses) { const w = (OBJECT_DEFS[h.type] || { sprite: [120] }).sprite[0] * 0.35;
      for (let y = Math.floor((h.y - 20) / TS); y <= Math.floor((h.y - 2) / TS); y++) for (let x = Math.floor((h.x - w) / TS); x <= Math.floor((h.x + w) / TS); x++) out.add(y * W.W + x);
      out.delete(Math.floor((h.y + 14) / TS) * W.W + Math.floor(h.x / TS)); }   // o tile da porta fica livre
    return out;
  }
  // ---------- ativação (histerese) e atualização ----------
  villageDist(v) { const p = this.player; return Math.hypot(p.x - v.x, p.y - v.y) / TS; }
  npcTerrain(n, x, y) { const W=this.world, tx=Math.floor(x/TS),ty=Math.floor((y-1)/TS);
    return tx>=0&&ty>=0&&tx<W.W&&ty<W.H&&W.islet[ty*W.W+tx]===n.village.isle&&W.terrain[ty*W.W+tx]!==TR.WATER;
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
    const p=physics.findFree(n,n.x,n.y,w,h,valid,80);
    if(!p)return false;
    n.x=p.x;n.y=p.y;n.hidden=false;physics.set(n,w,h,'npc');return true;
  }
  npcPrepare(dt) {
    this.npcActivation(dt);
    const physics=this.agentPhysics;
    for(const n of this.npcs||[]){
      if(!this._npcActive.has(n.village.isle)){physics.unreserve(n);n._pantryReserved=null;continue;}
      n.mind ||= makeMind(n.seed);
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
    const intents=[];
    for(const n of this.npcs||[])n._socialReady=false;
    for(const n of this.npcs||[]){
      if(!this._npcActive.has(n.village.isle)||!n.seen||n._blockedSpawn)continue;
      if(n.talking>0){
        n.talking-=dt;n.moving=false;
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
      const mind=n.mind||(n.mind=makeMind(n.seed)), v=n.village;
      v.pantry ||= {food:Math.max(4,v.residents*2),water:Math.max(4,v.residents*3)};
      advanceMind(mind,dt*1440/CONFIG.CLOCK.DAY_SECONDS,{rest:n.hidden&&n.state==='SLEEPING',moving:n.moving});
      const needs=mind.needs;
      // agente humano reage a uma ameaça percebida próxima, não a todos os mobs do mapa
      n._senseT=(n._senseT||0)-dt;
      if(n._senseT<=0&&!n.hidden){
        n._senseT=0.4+(n.seed%5)*0.06;
        const env={dark:this.clock.isNight,rain:!!this.weather?.raining};
        let danger=null;
        for(const b of physics.query({x:n.x-160,y:n.y-160,w:320,h:320})){
          const a=b.agent;if(b.kind!=='animal'||!a.def?.ambush)continue;
          const p=perceive(physics.collision,n,a,HUMAN_SENSES,env);
          if(p&&(!danger||p.distance<danger.distance))danger=p;
        }
        if(danger)remember(mind,'threat',danger,now,20);
        if(this.player&&!this.boat?.sailing){
          const p=perceive(physics.collision,n,this.player,HUMAN_SENSES,{...env,lit:!!(this.lanternOn?.()||this.torch?.left>0)});
          if(p)remember(mind,'player',p,now,90);
        }
        const heard=this.sounds?.hear(physics.collision,n,HUMAN_SENSES,{rain:env.rain,after:n._heardEvent||0,filter:e=>['tool','bow','impact','rattle','bee_alarm'].includes(e.kind)});
        if(heard){
          n._heardEvent=heard.event;
          if(heard.kind==='rattle'||heard.kind==='bee_alarm'){if(!danger)remember(mind,'threat',sensoryMemory(heard),now,16);}
          else if(heard.strength>.14&&(!recall(mind,'sound',now)||mind.goal!=='investigate'))remember(mind,'sound',sensoryMemory(heard),now,18);
        }
      }
      const sound=recall(mind,'sound',now);
      const threat=recall(mind,'threat',now), rain=!!this.weather?.raining;
      const choices=[
        {id:'routine',score:44+mind.traits.diligence*6,reason:'agenda da profissão'},
        {id:'investigate',score:51+mind.traits.curiosity*20,available:!!sound&&!n.hidden&&!rain,reason:'barulho inesperado'},
        {id:'shelter',score:rain?76+mind.traits.caution*5:0,available:rain,reason:'chuva'},
        {id:'safety',score:100,urgent:true,available:!!threat&&Math.hypot(n.x-threat.x,n.y-threat.y)<120,reason:'ameaça percebida'},
        needAction('eat',needs.hunger,{available:needs.hunger>35,reason:'fome: abastecer e comer'}),
        needAction('drink',needs.thirst,{available:needs.thirst>35,reason:'sede: abastecer e beber'}),
        needAction('sleep',needs.fatigue,{available:needs.fatigue>25,reason:'cansaço'}),
        needAction('social',needs.social,{weight:mind.traits.sociability,priority:0,available:needs.social>35,reason:'companhia'})
      ];
      const decision=choose(mind,choices,{now,margin:7,hold:4+mind.traits.patience*4});
      const intention=decision?.id, supply=intention==='eat'||intention==='drink';
      const res=intention==='eat'?'food':'water';
      if(mind.plan&&mind.plan.goal!==intention){trace(mind,'interrupt',mind.plan.goal,now);mind.plan=null;}
      intents.push({n,places,mind,v,needs,intention,supply,res,routine,k,sound});
    }
    // Decidir primeiro, executar depois: os moradores disputam estoque pelo
    // nível de necessidade, não pela ordem em que foram criados no mapa.
    const grants=allocatePantry(intents);
    for(const i of intents){
      if(i.paused){i.n._pantryReserved=grants.has(i.n)?i.res:null;continue;}
      const {n,places,mind,v,needs,intention,supply,res,routine,k,sound}=i;
      let task=routine;
      n._pantryReserved=grants.has(n)?res:null;
      if(supply){
        if(mind.plan?.steps[0]==='travel_home'&&!mind.carry[res]&&!n._pantryReserved){
          trace(mind,'replan','despensa sem reserva',now);mind.plan=null;
        }
        supplyPlan(mind,intention,n._pantryReserved?1:0,now);
        const source=['travel_source','collect'].includes(planStep(mind));
        task=source?{place:res==='water'?'water_source':n.role==='pescador'?'fishing_spot':'farm',type:'supply'}:{place:'house:'+n.home,type:intention};
      }else if(intention==='shelter'||intention==='safety'||intention==='sleep')task={place:'house:'+n.home,type:'sleep'};
      else if(intention==='investigate')task={place:routine.place,type:'investigate'};
      else if(intention==='social')task={place:'meeting_area',type:'social'};
      n.task=task;
      const homeTask=task.place==='house:'+n.home&&['sleep','home','eat','drink','carry'].includes(task.type);
      const key=intention&&intention!=='routine'?'need:'+intention+':'+task.place:day+':'+k+':routine';
      if(n._taskKey!==key){physics.unreserve(n);n._taskKey=key;n._taskElapsed=0;n._produce=0;n._alone=0;n._patrol=0;n._goal=null;n._goalRetry=0;n._nav=null;n._arrived=false;n._planBlocked=0;}
      const to=intention==='investigate'&&sound?{x:sound.x,y:sound.y}:placePoint(n,task.place,places);
      if(n.hidden){
        if(homeTask){
          physics.unreserve(n);n.state=task.type==='sleep'?'SLEEPING':task.type==='eat'?'EATING':task.type==='drink'?'DRINKING':'IDLE';
          n.moving=false;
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
      else if(task.type==='work'&&to.micro&&n._taskElapsed%40>=14&&n._taskElapsed%40<36)goal=to.micro[1]||to;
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
        const moved=nav.move(n,n._goal,NPC.SPEED,dt,w,h,valid);
        n.moving=moved>0.02;n.state=n.moving?((task.type==='carry'||(supply&&mind.carry[res]&&task.type!=='supply'))?'CARRYING':'WALKING'):'IDLE';
        if(supply&&planStep(mind)==='collect'&&mind.plan.elapsed>0)mind.plan.elapsed=0;
        if(n.moving)n._planBlocked=0;else if(!['planning','yield','waiting'].includes(n._nav?.status))failed();
        if(n.moving){n.face=[n.x-ox,n.y-oy];n.stepAcc=(n.stepAcc||0)+moved;this.sounds?.moved(n,n.x-ox,n.y-oy,'step',12,55);}
        n._arrived=false;
      }else{
        n._arrived=true;n.moving=false;n._planBlocked=0;n._taskElapsed+=dt;
        if(homeTask&&Math.hypot(n.x-to.x,n.y-to.y)<=20){n.hidden=true;physics.remove(n);physics.unreserve(n);n.state=task.type==='sleep'?'SLEEPING':task.type==='eat'?'EATING':task.type==='drink'?'DRINKING':'IDLE';}
        else if(supply&&task.type==='supply'){
          n.state='WORKING';
          if(planStep(mind)==='travel_source')nextStep(mind,now);
          if(planStep(mind)==='collect'){
            mind.plan.elapsed+=dt;
            if(mind.plan.elapsed>=4){mind.carry[res]=1;nextStep(mind,now);}
          }
        }
        else if(task.type==='investigate'){n.state='IDLE';n.face=[sound.x-n.x||1,sound.y-n.y];if(n._taskElapsed>=1.5){delete mind.memory.sound;mind.hold=0;}}
        else if(task.patrol){n.state='IDLE';if(n._taskElapsed>=8){n._patrol++;n._taskElapsed=0;n._goal=null;}}
        else {
          n.state=task.type==='work'?'WORKING':'IDLE';
          n._socialReady=task.type==='social';
          if(task.type==='work'){
            n._produce=(n._produce||0)+dt;
            if(n._produce>=15){n._produce=0;const place=task.place;
              if(['farm','fishing_spot','hunting_area'].includes(place))v.pantry.food=Math.min(100,v.pantry.food+1);
              if(place==='water_source')v.pantry.water=Math.min(100,v.pantry.water+2);
            }
          }
          n.face=[goal.x-n.x||1,goal.y-n.y];}
      }
      n.animT+=dt;
    }
    this._socialPairs=stepSocial(this.npcs||[],physics,dt,now,this._socialPairs);
    for(const {n,mind,intention} of intents){
      if(!n._socialReady||intention!=='social')continue;
      // Um encontro concluído tem intervalo antes de outra conversa.
      // Não ficar indefinidamente parado quando não há parceiro disponível.
      n._alone=n._socialPartner?0:(n._alone||0)+dt;
      if(mind.needs.social<35){mind.goal='routine';mind.hold=0;n._alone=0;}
      else if(n._alone>=8){abandonPlan(mind,now,30,'sem companhia');physics.unreserve(n);n._alone=0;}
    }
  }
  // entidades para desenhar (mesma ordenação dos animais)
  npcVisible(x0, y0, x1, y1) { const out = []; if (this.cave || !this.npcs) return out;
    for (const n of this.npcs) if (!n.hidden && !n._blockedSpawn && this._npcActive.has(n.village.isle) && n.x > x0 - 40 && n.x < x1 + 40 && n.y > y0 && n.y < y1 + 80) out.push(n); return out; }
  npcDir(n) { const [dx, dy] = n.face; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy < 0 ? 'up' : 'down'); }
  drawNpc(ctx, n) {
    const a = this.assets, S = NPC_SPRITES, [cw, ch] = S.cell, [ax, ay] = S.anchor, px = Math.round(n.x - ax), py = Math.round(n.y - ay);
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(n.x, n.y - 2, 10, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    const place = n.task ? n.task.place.replace(/:\d+/, '') : '', row0 = ACTIVITY_ANIM[place];
    if (n.state === 'WORKING' && row0 !== undefined && (CAN_ANIM[n.role] || []).includes(place)) { const im = a[`npc_${n.sheet}_work`]; if (im) { const row = row0, f = Math.floor(n.animT * 4) % 3, left = n.face[0] < 0;
      if (left) { ctx.save(); ctx.translate(px + cw, py); ctx.scale(-1, 1); ctx.drawImage(im, f * cw, row * ch, cw, ch, 0, 0, cw, ch); ctx.restore(); } else ctx.drawImage(im, f * cw, row * ch, cw, ch, px, py, cw, ch); return; } }
    const im = a[`npc_${n.sheet}_walk`]; if (!im) return; const row = S.walk.rows[this.npcDir(n)];
    const sd = (this.npcDir(n) === 'left' || this.npcDir(n) === 'right') ? 9.5 : 10.5;                           // px por quadro da sequência (mesmos valores do jogador)
    const col = n.state === 'WALKING' || n.state === 'CARRYING' ? S.walk.steps[Math.floor((n.stepAcc || 0) / sd) % 4] : S.walk.idle;
    ctx.drawImage(im, col * cw, row * ch, cw, ch, px, py, cw, ch);
    if (n.state === 'CARRYING') { ctx.fillStyle = '#8a5a2b'; ctx.fillRect(Math.round(n.x) - 6, py + 22, 12, 8); ctx.fillStyle = '#c99a5b'; ctx.fillRect(Math.round(n.x) - 5, py + 22, 10, 2); }   // cesto (provisório, por código)
  }
  // ---------- conversa ----------
  npcNear(x, y, r) { let best = null, bd = r; for (const n of this.npcs || []) { if (n.hidden || n._blockedSpawn || !this._npcActive.has(n.village.isle)) continue; const d = Math.hypot(n.x - x, n.y - y); if (d < bd) { bd = d; best = n; } } return best ? { target: best, dist: bd } : null; }
  npcLabel(n) { return `${n.name}, ${n.sex === 'f' ? ROLES[n.role].fem : ROLES[n.role].label}`; }
  talkTo(n) {
    const p = this.player; n.face = [p.x - n.x, p.y - n.y]; n.talking = 4;
    const lines = NPC.LINES[n.role], k = (Math.floor(this.clock.minutes / 1440) + n.seed) % lines.length, folga = dayKind(n, this.clock.info.day) === 'D';
    n.mind ||= makeMind(n.seed);const mind=n.mind;
    const known=this.villageSaved.met?.has(n.id);
    remember(mind,'player',{x:p.x,y:p.y},this.clock.minutes,1440);
    const encounter=talkWithPlayer(n,this.clock.minutes);
    let extra=(known||encounter.known)?'Que bom ver você outra vez. ':'';
    if(mind.goal==='safety')extra+='Estou preocupado com um perigo por perto. ';
    else if(this.weather?.raining)extra+='A chuva está forte; melhor procurar abrigo. ';
    else if(n.village.pantry&&n.village.pantry.food<3)extra+='Estamos com pouco alimento guardado. ';
    else if(mind.needs.thirst>75)extra+='Preciso ir buscar água daqui a pouco. ';
    else if(mind.needs.hunger>75)extra+='Preciso passar em casa para comer. ';
    else {
      const friend=(this.npcs||[]).filter(q=>q!==n&&q.village===n.village&&relation(n,q))
        .sort((a,b)=>relation(n,b).last-relation(n,a).last)[0];
      if(friend&&this.clock.minutes-relation(n,friend).last<180)extra+='Estive conversando com '+friend.name+' há pouco. ';
      else if(encounter.count>=3)extra+='Já conheço bem seu rosto por aqui. ';
    }
    this.dialog.show(this.npcLabel(n) + ` — ${n.village.name}`, extra+(folga ? 'Hoje é dia de descanso. ' : '') + lines[k]);
    const met = (this.villageSaved.met ||= new Set()); if (!met.has(n.id)) { met.add(n.id); this.gain('exploracao', 3); }   // só o primeiro encontro rende XP
    return true;
  }
}
export { SEX_WORD };
