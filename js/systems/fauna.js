import {applyLife,populationEnabled,LIFE_PROFILES} from './populationLife.js';
import {juvenileMammalStep} from './juvenileMammals.js';
import {riverHunterStep,riverTerrain,riverWater,trackOtter,drawRiverHunter} from './riverHunters.js';
import {consumePrey,canHunt,sustainMeal} from './predation.js';
import {caimanStep,caimanTerrain,caimanWater} from './caimans.js';
import {freshwaterDirection,freshwaterFrame,FRESHWATER_VERTICAL} from '../data/freshwaterDirections.js';
import {capybaraStep,capybaraTerrain,capybaraWater} from './capybaras.js';
import {bigCatStep,isBigCat,bigCatPrey,catVisibility} from './bigCats.js';
import {coldActivity,trackColdActivity} from './coldActivity.js';
import {penguinStep,penguinPhase,penguinWater,penguinLand,penguinDiveStep,penguinSubmerged} from './penguins.js';
import {anacondaStep,anacondaTerrain,anacondaWater,trackAnaconda,drawAnaconda,anacondaPrey} from './anacondas.js';
import {boaStep,isBoaPrey,boaVisibility,trackSerpent,drawSerpent} from './serpents.js';
import {crabStep} from './crabs.js';
import { findEscapeRoute } from '../engine/escapeRoute.js';
import { QUADRUPED_WALK,quadrupedDirection,quadrupedWalkFrame,quadrupedPose } from '../data/quadrupedSprites.js';
import { bonded,companionStep,recordTrail } from './companions.js';
import { familiarizeStep,frightenFamiliar } from './familiarity.js';
import { makeMind, advanceMind, choose, remember, recall, needAction, ensurePlan, nextStep, planStep, finishPlan, abandonPlan, blocked, targetBlocked, avoidTarget } from './agentMind.js';
import { perceive, animalSenses, lineOfSight, sensoryMemory } from '../engine/perception.js';
import { CONFIG } from '../core/config.js';
import { TERRAIN as TR, WATER_KIND as WK, TILE as T } from '../world/constants.js';
import { mulberry32 } from '../world/noise.js';
import { ANIMALS, FAUNA_PROPS } from '../data/animals.js';
import { OBJECT_DEFS } from '../data/objects.js';
import { ANIMAL_SPRITES } from '../data/animalSprites.js';
import { placeFauna, habitatOk } from '../world/fauna.js';
import { TADPOLE_SEASONS, FROG_CALL_SEASONS } from '../data/calendar.js';

// Animais vivos: estado, comportamento simples e desenho. Só os animais perto da câmera são atualizados (os outros ficam
// parados em casa até a câmera chegar); só os visíveis são desenhados.
//
// Comportamentos (veja js/data/animals.js):
//   walker  anda até pontos aleatórios perto de casa, para e faz poses (comer, olhar...); foge correndo ou se esconde no casco
//   hopper  fica parado e dá pulos curtos; foge pulando
//   wader   anda devagar na beira d'água e pesca; voa para outro ponto da margem se assustado
//   flyer   no chão (sanhaço) ou num poleiro (coruja, morcego); voa e pousa longe se assustado; à noite morcegos voam em círculos
//   swimmer nada perto da margem, só na água rasa; se assustado afunda (fica quase invisível) por um tempo
// Fora do horário (activity) o animal DESCANSA na pose 'rest' e não anda.
const FRAME = {};                                   // quadro (nome) -> índice na tira, por folha
for (const [k, m] of Object.entries(ANIMAL_SPRITES)) FRAME[k] = Object.fromEntries(m.frames.map((f, i) => [f, i]));
// Os pequenos pássaros no solo não têm corpo sólido; a caça natural
// deve testá-los sem introduzir colisão artificial nem capturar em voo.
const ediblePrey=(hunter,q)=>!!q&&!(hunter.young&&hunter.life)&&(
  (['gato','cachorro_do_mato'].includes(hunter.species)&&['calango','cururu'].includes(q.species))||
  (hunter.species==='graxaim_do_campo'&&['gralha_azul','sanhaco','calango','cururu'].includes(q.species))
);
const onGround=q=>q.life?.stage!=='larva'&&q.state!=='fly'&&q.state!=='circle'&&q.alt<=2&&q.lift<=2&&!q.sheltered&&!q._predated&&!q._blockedSpawn&&!q.companion;
const isBird=a=>['garca','sanhaco','gralha_azul'].includes(a.species);
const birdSeedFood=(a,o)=>a.species==='gralha_azul'?(o.pinhaoN>0||/^(tree_araucaria|bush_frio|plant_campo_frio)/.test(o.type)):o.fruit==='ripe'&&o.fruitN>0;
const resourceKey=(food,target)=>food?'food:'+String(target.id??target.x+','+target.y):'water:'+target.x+','+target.y;
const dist = (ax, ay, bx, by) => Math.sqrt((ax - bx) * (ax - bx) + (ay - by) * (ay - by));

export class Animal {
  constructor(spawn, world, fields, rngSeed) {
    const def = ANIMALS[spawn.species];
    this.id = spawn.id; this.species = spawn.species; this.def = def; this.variant=spawn.variant??null;
    this.young = !!spawn.young; this.sheet = this.young ? def.young.sheet : spawn.sex==='female'&&def.femaleSheet?def.femaleSheet:def.sheet;
    this.herd=spawn.herd??null;this.sex=spawn.sex??null;
    this.x = spawn.x; this.y = spawn.y; this.homeX = spawn.x; this.homeY = spawn.y;
    this.lift = spawn.lift || 0; this.perch = spawn.perch || null; this.hang = !!spawn.hang;
    this.alt = 0; this.facing = (spawn.id % 2) ? 1 : -1;
    if(QUADRUPED_WALK[this.species]){this.walkDir=this.facing>0?'right':'left';this.walkDistance=0;this.walkMoving=false;}
    this.state = 'idle'; this.anim = 'idle'; this.animT = 0; this.timer = 1 + (spawn.id % 5) * 0.4;
    this.target = null; this.flight = null; this.alpha = 1; this.stuck = 0;
    this.rng = mulberry32(rngSeed);
    this.mind = makeMind(rngSeed);
    this.speedMul = this.young ? (def.young.speed / def.speed) : 1;
  }
  get label() { return this.actionLabel || (this.young ? this.def.young.label : this.variant==='melanistic'?'Onça-preta':this.def.label); }   // L1: com ação (pegar), o balão mostra a ação
  get sortY() { return this.y; }
  get text() { if(this.species==='sucuri'&&this.young)return 'Uma sucuri jovem, menor e mais esguia que um adulto.'; if(this.species==='jacare'&&this.young)return 'Um jacaré jovem, de faixa escura na cauda e olhos atentos.'; if(this.species==='capivara'&&this.young)return 'Um filhote de capivara que acompanha o grupo e procura a água quando ameaçado.'; return this.variant==='melanistic'?'Uma onça-pintada melânica. As rosetas continuam presentes sob a pelagem escura.':this.resting && this.def.restText ? this.def.restText : this.def.text; }
  get cell() { return QUADRUPED_WALK[this.species]?.cell||ANIMAL_SPRITES[this.sheet].cell; }
  // caixa de interação/depuração (em volta dos pés)
  get collider() { const [fw, fh] = this.def.foot; return { x: this.x - fw / 2 - 4, y: this.y - fh - 6 - this.lift, w: fw + 8, h: fh + 8 }; }
  frameIndex() {
    if(this.def.directionalOnly)return quadrupedWalkFrame(QUADRUPED_WALK[this.species],this.walkDir,this.walkDistance,this.walkMoving).col;
    const a = this.def.anims[this.anim] || this.def.anims.idle, fr = a.frames, n = fr.length;
    const name = fr[Math.floor(this.animT * a.fps) % n];
    const idx = FRAME[this.sheet][name];
    return idx !== undefined ? idx : (FRAME[this.sheet].idle ?? FRAME[this.sheet].walk0 ?? 0);
  }
}

export class Fauna {
  constructor(world, collision, opts = {}) {
    this.world = world; this.collision = collision;
    const placed = placeFauna(world); this.fields = placed.fields;
    this.spawnById=new Map(placed.animals.map(s=>[s.id,s]));
    this.animals = placed.animals.map((s) => new Animal(s, world, placed.fields, (s.id * 2654435761 + 12345) >>> 0));
    if(populationEnabled(world))for(const a of this.animals)if(a.species==='jabuti'&&a.young)applyLife(a,{origin:'initial',stage:'juvenile',bornAt:0,matureAt:LIFE_PROFILES.jabuti.maturityDays*1440});
    this.props = placed.props.map((p, i) => ({ ...p, id: i, def: FAUNA_PROPS[p.kind], label: FAUNA_PROPS[p.kind].label, text: FAUNA_PROPS[p.kind].text,
      get sortY() { return this.y; }, get collider() { return { x: this.x - 8, y: this.y - 8, w: 16, h: 10 }; } }));
    this.events = [];                                  // 0.2.0: avisos e picadas dos animais perigosos (a partida lê e esvazia a cada quadro)
    this.night = false; this.hour = null; this.season = 0;               // controlados pelo relógio (Fase 3)
    this.active = 0;
    this.radius = opts.radius || 520;                 // atualiza animais a até ~1 tela da câmera
    this._vis = [];
  }
  // girinos só existem na época de chuva (nas outras estações viram sapos / a lagoa seca)
  present(a) { return !a._predated && (a.def.behavior==='penguin'?penguinPhase(a,this.minutes,this.season)!=='away':(!a.def.seasons || a.def.seasons.includes(this.season))); }
  isActive(def,individual=null,hour=this.hour) { const specific=individual?coldActivity(individual,hour):null;if(specific!==null)return specific; const a = def.activity; return a === 'any' || (a === 'night' ? this.night : a === 'day' ? !this.night : a === 'twilight' && this.hour != null ? (this.hour >= 5 && this.hour < 8 || this.hour >= 16.5 && this.hour < 19.5) : true); }

  addTransferred(q) { const a=new Animal(q,this.world,this.fields,(q.id*2654435761+12345)>>>0);this.animals.push(a);return a; }
  solid(a) { return this.present(a) && !a.companion?.aboard && !a.companion?.shelter && !a.sheltered && a.state !== 'fly' && a.state !== 'circle' && !(a.def.behavior==='riverHunter'&&a.state==='dive') && a.alt <= 2 && a.lift <= 2 && a.def.foot[0] >= 8 && !(a.def.ambush?.hidden && (a.state === 'rest'||a.state==='idle')); }
  inRange(a, x0,y0,x1,y1) { const R=this.radius; return a.x>=x0-R&&a.x<=x1+R&&a.y>=y0-R&&a.y<=y1+R; }
  prepareBodies(physics, nav, camX,camY,vw,vh) {
    this.physics=physics;this.nav=nav;
    for(const a of this.animals){
      if(!this.solid(a)||!bonded(a)&&!this.inRange(a,camX,camY,camX+vw,camY+vh))continue;
      const [w,h]=a.def.foot, valid=(x,y)=>this.traversable(a,x,y);
      const at=physics.materialize(a,a.x,a.y,w,h,valid,this._t||0,48,(a.def.behavior==='penguin'||a.def.behavior==='capybara'||a.def.behavior==='caiman'||a.def.behavior==='anaconda'||a.def.behavior==='riverHunter'||isBigCat(a))?r=>r.owner!=='water':null);
      if(at){a.x=at.x;a.y=at.y;physics.set(a,w,h,'animal');a._blockedSpawn=false;}
      else a._blockedSpawn=true;
    }
  }
  // ---------------- movimento ----------------
  tileOk(a, x, y) { if(a.life?.stage==='larva'&&!this.freshAt(Math.floor(x/T),Math.floor((y-1)/T)))return false; if(a.def.behavior==='riverHunter')return riverTerrain(this,x,y); if(a.def.behavior==='anaconda')return anacondaTerrain(this,x,y); if(a.def.behavior==='caiman')return caimanTerrain(this,x,y); if(a.def.behavior==='capybara')return capybaraTerrain(this,x,y); if(a.def.behavior==='penguin')return penguinLand(this,x,y)||penguinWater(this,x,y); const tx = Math.floor(x / T), ty = Math.floor((y - 1) / T); return habitatOk(this.world, this.fields, a.def, tx, ty) || (a.def.swims && this.freshAt(tx, ty)); }
  // Habitats são preferência; terra firme pode ser cruzada por animais
  // terrestres durante busca de recursos/fuga. Especialistas aquáticos e
  // de margem mantêm suas restrições.
  traversable(a,x,y,restoring=false){
    if(a.def.behavior==='crab'||a.def.behavior==='penguin'||a.def.behavior==='capybara'||a.def.behavior==='caiman'||a.def.behavior==='anaconda'||a.def.behavior==='riverHunter'||a.def.behavior==='serpent')return this.tileOk(a,x,y);
    if(this.harborWalkable?.(x,y-1))return true;
    const W=this.world,tx=Math.floor(x/T),ty=Math.floor((y-1)/T);
    if(tx<1||ty<1||tx>=W.W-1||ty>=W.H-1)return false;
    if(a.def.behavior==='swimmer'||a.def.habitat.on==='shore'||a.def.habitat.on==='perch')return this.tileOk(a,x,y);
    const t=W.terrain[ty*W.W+tx];
    if(!restoring&&this.tide?.active&&!a.def.swims&&!this.tide.allows(this.harborWalkable?.(a.x,a.y-1)?-1:this.tide.index(a.x,a.y-1),ty*W.W+tx))return false;
    return t!==TR.WATER||(a.def.swims&&this.freshAt(tx,ty));
  }
  // água doce (rio, vau, lago): onde quem nada (teiú) pode entrar
  freshAt(tx, ty) { const w = this.world; if(tx<0||ty<0||tx>=w.W||ty>=w.H)return false; const i = ty * w.W + tx, k = w.waterKind && w.waterKind[i]; return w.terrain[i] === 3 && !w.brackish?.[i] && (k === WK.LAKE || k === WK.RIVER || k === WK.FORD); }
  pickTarget(a, r0, r1, fromX = a.homeX, fromY = a.homeY) {
    for (let k = 0; k < 12; k++) {
      const ang = a.rng() * Math.PI * 2, d = r0 + a.rng() * (r1 - r0), x = fromX + Math.cos(ang) * d, y = fromY + Math.sin(ang) * d * 0.7;
      if (this.tileOk(a, x, y) && (!this.physics || this.physics.free(a,x,y,...a.def.foot,null,false,a.def.swims?(r)=>r.owner!=='water':null))) return { x, y };
    }
    return null;
  }
  // anda em direção ao alvo usando a colisão real (água funda e troncos bloqueiam) e sem sair do habitat. Devolve px andados.
  step(a, tx, ty, speed, dt) {
    if(this.tide?.active&&!a.def.swims&&!this.harborWalkable?.(a.x,a.y-1))speed*=this.tide.mud(this.tide.index(a.x,a.y-1));
    const dx = tx - a.x, dy = ty - a.y, d = Math.sqrt(dx * dx + dy * dy); if (d < 1) return 0;
    const s = Math.min(d, speed * dt), mx = dx / d * s, my = dy / d * s;
    if (Math.abs(mx) > 0.05) a.facing = mx > 0 ? 1 : -1;
    let nx = a.x + mx, ny = a.y + my;
    if(this.physics && this.solid(a)){
      const [w,h]=a.def.foot, ox=a.x,oy=a.y;
      const keep=a.def.swims?(r)=>r.owner!=='water':null;
      const valid=(x,y)=>this.traversable(a,x,y);
      const direct=a.state==='flee'||!valid(tx,ty);
      if(direct)a._nav=null;
      const moved=direct?this.physics.steer(a,{x:tx,y:ty},speed,dt,w,h,valid,keep):this.nav.move(a,{x:tx,y:ty},speed,dt,w,h,valid,keep);
      if(Math.abs(a.x-ox)>0.05)a.facing=a.x>ox?1:-1;
      if(moved>.02)a._senseFace=[a.x-ox,a.y-oy];
      return moved;
    }
    if (a.def.behavior !== 'swimmer') { const [fw, fh] = a.def.foot; const p = this.collision.moveFoot(a.x, a.y, fw, fh, mx, my, a.def.swims ? (r) => r.owner !== 'water' : null); nx = p.x; ny = p.y; }
    if (!this.tileOk(a, nx, ny)) { if (this.tileOk(a, nx, a.y)) ny = a.y; else if (this.tileOk(a, a.x, ny)) nx = a.x; else return 0; }
    const moved = Math.sqrt((nx - a.x) * (nx - a.x) + (ny - a.y) * (ny - a.y)); if(moved>.02)a._senseFace=[nx-a.x,ny-a.y];a.x = nx; a.y = ny; return moved;
  }
  // Para corredores terrestres, planeja uma fuga estável quando a reta
  // aponta para água/obstáculo; segue os pontos com a física normal.
  escapeStep(a,threat,speed,dt){
    if(!this.physics||!this.nav||!this.solid(a)||(a.def.behavior!=='walker'&&!isBigCat(a))){
      const dx=a.x-threat.x,dy=a.y-threat.y,L=Math.hypot(dx,dy)||1;
      return this.step(a,a.x+dx/L*80,a.y+dy/L*80,speed,dt);
    }
    const [w,h]=a.def.foot,valid=(x,y)=>this.traversable(a,x,y),keep=a.def.swims?r=>r.owner!=='water':null;
    let e=a._escape;
    if(!e||dist(e.threat.x,e.threat.y,threat.x,threat.y)>48){
      a._escape=e={threat:{x:threat.x,y:threat.y},path:[],retry:0,blocked:0};
      a._nav=null;a._avoid=null;
    }
    e.retry=Math.max(0,e.retry-dt);
    if(!e.path.length){
      if(e.retry>0){a.anim=a.def.anims.idle?'idle':'rest';return 0;}
      e.threat={x:threat.x,y:threat.y};
      const route=findEscapeRoute(this.physics,this.nav,a,threat,w,h,valid,keep);
      if(route?.deferred){a.anim=a.def.anims.idle?'idle':'rest';return 0;}
      if(!route){e.retry=.5;a.anim=a.def.anims.idle?'idle':'rest';a._senseFace=[threat.x-a.x,threat.y-a.y];return 0;}
      e.path=route.path;e.blocked=0;
      if(route.detour&&a.fleeT>0&&!a._escapeExtended){a.fleeT=Math.max(a.fleeT,2.5);a._escapeExtended=true;}
    }
    let budget=speed*dt,moved=0;
    while(e.path.length&&budget>.001){
      const p=e.path[0],dx=p.x-a.x,dy=p.y-a.y,d=Math.hypot(dx,dy);
      if(d<.5){e.path.shift();continue;}
      const length=Math.min(d,budget),ox=a.x,oy=a.y;
      const q=this.physics.move(a,a.x,a.y,w,h,dx/d*length,dy/d*length,valid,keep);
      a.x=q.x;a.y=q.y;this.physics.sync(a);
      const actual=dist(ox,oy,a.x,a.y);moved+=actual;budget-=length;
      if(actual>.01){a._senseFace=[a.x-ox,a.y-oy];if(Math.abs(a.x-ox)>.05)a.facing=a.x>ox?1:-1;}
      if(dist(a.x,a.y,p.x,p.y)<.5)e.path.shift();
      if(actual<length*.25)break;
    }
    if(moved<speed*dt*.2)e.blocked+=dt;else e.blocked=0;
    if(e.blocked>.25){e.path=[];e.retry=.15;e.blocked=0;}
    if(moved<.01)a.anim=a.def.anims.idle?'idle':'rest';
    return moved;
  }
  startIdle(a, t0 = 1.5, t1 = 4) {
    let list = this.night || !a.def.dayIdles ? a.def.idles : a.def.dayIdles;
    if (a.def.callSeasons && !a.def.callSeasons.includes(this.season)) list = list.filter(k => k !== 'call');   // fora da época, o sapo não canta
    a.state = 'idle'; a.anim = list[Math.floor(a.rng() * list.length)]; a.animT = 0; a.timer = t0 + a.rng() * (t1 - t0);
  }
  // voo: sobe, vai ao destino e desce (parábola); ignora colisão
  startFlight(a, to, liftTo = 0) { a.flight = { x0: a.x, y0: a.y, l0: a.lift, x1: to.x, y1: to.y, l1: liftTo, t: 0, T: Math.max(0.8, dist(a.x, a.y, to.x, to.y) / (a.def.flySpeed || 60)) };
    a.state = 'fly'; a.anim = 'fly'; a.animT = 0; a.facing = to.x > a.x ? 1 : -1; }

  // Perfis de alimentação simplificados, específicos para o jogo. Não
  // alteram o inventário do jogador: os recursos naturais são manchas renováveis.
  foodAt(a){
    const d=a.def, candidates=this.resourceIndex?.near(a.x-220,a.y-220,a.x+220,a.y+220,[])||[];
    let best=null,bd=Infinity;
    for(const o of candidates.sort((p,q)=>dist(a.x,a.y,p.x,p.y)-dist(a.x,a.y,q.x,q.y))){
      const t=o.type;
      const fruit=o.fruit==='ripe'&&o.fruitN>0;
      const low=/^(grass|capim|arbusto|bush|pitanga|samambaia|fern|flor|flower|plant_campo_frio|plant_geada|plant_frio_fern)/.test(t);
      const insects=/^(tree_stump|tronco_seco|arbusto|grass|capim|bush|lajedo)/.test(t);
      if(!((['jabuti','teiu','sarue','sanhaco'].includes(a.species)&&(fruit||low))||(['calango','tatu_bola'].includes(a.species)&&insects)||(a.species==='veado_campeiro'&&low)||(a.species==='graxaim_do_campo'&&(fruit||insects||low))))continue;
      if((this.foodCooldown?.get(o.id)||0)>this.minutes||targetBlocked(a.mind,resourceKey(true,o),this.minutes))continue;
      const p=this.physics.findFree(a,o.x,o.y+8,...d.foot,(x,y)=>this.traversable(a,x,y),32);
      if(!p)continue;const r=dist(a.x,a.y,p.x,p.y);if(r<bd){bd=r;best={...p,id:o.id,source:o};if(r<40)break;}
    }return best;
  }
  waterAt(a){
    const W=this.world,tx=Math.floor(a.x/T),ty=Math.floor(a.y/T);let best=null,bd=Infinity;
    for(let y=Math.max(1,ty-9);y<=Math.min(W.H-2,ty+9);y++)for(let x=Math.max(1,tx-9);x<=Math.min(W.W-2,tx+9);x++){
      if(W.terrain[y*W.W+x]===TR.WATER)continue;
      if(![[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>this.freshAt(x+dx,y+dy)))continue;
      const px=x*T+16,py=y*T+22;
      if(targetBlocked(a.mind,resourceKey(false,{x:px,y:py}),this.minutes)||!this.physics.free(a,px,py,...a.def.foot,(u,v)=>this.traversable(a,u,v)))continue;
      const r=dist(a.x,a.y,px,py);if(r<bd){bd=r;best={x:px,y:py};}
    }return best;
  }
  // A vida das aves usa os mesmos objetivos, mas os trajetos longos são
  // feitos em voo. Frutas/peixes são manchas naturais renováveis, não loot.
  birdFoodAt(a){
    if(a.species==='sanhaco'||a.species==='gralha_azul'){
      const candidates=this.resourceIndex?.near(a.x-240,a.y-240,a.x+240,a.y+240,[])||[];
      let best=null,bd=Infinity;
      for(const o of candidates){
        if(!birdSeedFood(a,o)||o.id==null||(this.foodCooldown?.get(o.id)||0)>this.minutes||targetBlocked(a.mind,resourceKey(true,o),this.minutes))continue;
        const p=this.physics.findFree(a,o.x,o.y+8,...a.def.foot,(x,y)=>this.traversable(a,x,y),32);
        if(!p)continue;const d=dist(a.x,a.y,p.x,p.y)-(a.species==='gralha_azul'&&o.pinhaoN>0?120:0);if(d<bd){bd=d;best={...p,id:o.id,source:o};}
      }
      return best;
    }
    // Uma mancha de pesca por tile de margem, cada uso renova depois de 90 min.
    const point=p=>{if(!p||!this.tileOk(a,p.x,p.y))return null;const id='shore:'+Math.floor(p.x/T)+','+Math.floor(p.y/T);
      return (this.foodCooldown?.get(id)||0)>this.minutes||targetBlocked(a.mind,'food:'+id,this.minutes)?null:{...p,id};};
    let best=point({x:a.x,y:a.y}),bd=best?0:Infinity;if(best)return best;
    for(let k=0;k<8;k++){const q=point(this.pickTarget(a,24,160,a.x,a.y));if(!q)continue;const d=dist(a.x,a.y,q.x,q.y);if(d<bd){best=q;bd=d;}}
    return best;
  }
  birdMindStep(a,dt,active){
    if(!this.physics||!Number.isFinite(this.minutes)||!active||a.sheltered||a.state==='fly'||a.lift>2)return false;
    const m=a.mind,n=m.needs,now=this.minutes;
    a._birdThinkT=(a._birdThinkT||0)-dt;
    if(a._birdThinkT<=0){
      a._birdThinkT=.8+(a.id%5)*.09;
      const old=a._birdFood;
      if(old&&((this.foodCooldown?.get(old.id)||0)>now||!this.traversable(a,old.x,old.y)||old.source&&(!birdSeedFood(a,old.source)||!this.resourceIndex?.near(old.source.x-2,(old.source.sortY??old.source.y)-2,old.source.x+2,(old.source.sortY??old.source.y)+2,[]).includes(old.source))))a._birdFood=null;
      if(n.hunger>48&&!a._birdFood&&!blocked(m,'forage',now))a._birdFood=this.birdFoodAt(a);
      if(a._birdWater&&!this.traversable(a,a._birdWater.x,a._birdWater.y))a._birdWater=null;
      if(n.thirst>55&&!a._birdWater&&!blocked(m,'drink',now))a._birdWater=this.waterAt(a);
      choose(m,[
        {id:'routine',score:43,reason:'território habitual'},
        needAction('forage',n.hunger,{available:!!a._birdFood,reason:a.species==='garca'?'pescar na margem':a.species==='gralha_azul'?'pinhões e alimento no solo':'fruta madura localizada'}),
        needAction('drink',n.thirst,{available:!!a._birdWater,reason:'água doce localizada'}),
        needAction('rest',n.fatigue,{reason:'cansaço'})
      ],{now,hold:4+m.traits.patience*4});
    }
    if(m.plan&&m.plan.goal!==m.goal){m.plan=null;a._needStuck=0;}
    a._escape=null;a._escapeExtended=false;
    if(m.goal==='rest'){ensurePlan(m,'rest',['rest'],now);a.state='rest';a.anim='rest';a.resting=true;if(n.fatigue<25)finishPlan(m,now);return true;}
    if(m.goal!=='forage'&&m.goal!=='drink')return false;
    const food=m.goal==='forage',q=food?a._birdFood:a._birdWater;
    if(!q||food&&(this.foodCooldown?.get(q.id)||0)>now){abandonPlan(m,now,4,'recurso indisponível');a._birdThinkT=0;return false;}
    ensurePlan(m,m.goal,['approach','consume'],now,resourceKey(food,q));
    const d=dist(a.x,a.y,q.x,q.y);
    if(d>5){
      if(planStep(m)==='consume'){m.plan.index=0;m.plan.elapsed=0;}
      if(d>28||a.species!=='garca'){this.startFlight(a,q,0);return true;}
      a.state='walk';a.anim='walk';a.target=q;
      const moved=this.step(a,q.x,q.y,a.def.speed,dt);
      if(moved>.02)a._needStuck=0;
      else if(!['planning','yield','waiting'].includes(a._nav?.status))a._needStuck=(a._needStuck||0)+dt;
      if(a._needStuck>2){avoidTarget(m,resourceKey(food,q),now);if(food)a._birdFood=null;else a._birdWater=null;abandonPlan(m,now,4);a._needStuck=0;}
      return true;
    }
    a._needStuck=0;
    if(planStep(m)==='approach')nextStep(m,now);
    a.state=food?'forage':'drink';a.anim=food?(a.species==='garca'?'fish':'peck'):'idle';m.plan.elapsed+=dt;
    if(m.plan.elapsed>=(food&&a.species==='garca'?3:2)){
      if(food){n.hunger=Math.max(0,n.hunger-45);(this.foodCooldown ||= new Map()).set(q.id,now+(a.species==='garca'?90:180));a._birdFood=null;}
      else{n.thirst=Math.max(0,n.thirst-55);a._birdWater=null;}
      finishPlan(m,now);a._birdThinkT=0;this.startIdle(a,1,2);
    }return true;
  }
  escapeLanding(a,threat){
    let best=null,bd=-Infinity;
    const start=dist(a.x,a.y,threat.x,threat.y);
    for(let k=0;k<8;k++){
      const q=this.pickTarget(a,180,320,a.x,a.y);if(!q)continue;
      const d=dist(q.x,q.y,threat.x,threat.y);
      if(d>start+25&&d>bd){best=q;bd=d;}
    }
    return best;
  }
  mindStep(a,dt,px,py,active){
    if(!this.physics||!Number.isFinite(this.minutes)||a.def.behavior==='ambush')return false;
    if(isBird(a))return this.birdMindStep(a,dt,active);
    const m=a.mind,n=m.needs,now=this.minutes;
    if(!active||a.sheltered||a.state==='fly'||a.state==='circle'||a.lift>2||a.def.behavior==='swimmer'||a.def.behavior==='flyer')return false;
    a._thinkT=(a._thinkT||0)-dt;
    if(a._thinkT<=0){
      a._thinkT=0.6+(a.id%7)*0.06;
      // Só entidades observadas renovam memória. Não mantém ponteiro vivo para presa.
      let threat=null,prey=null;
      const profile=animalSenses(a),radius=profile.vision,env={dark:this.night,rain:this.rain};
      const predator=q=>q?.species==='gato'||q?.species==='cachorro_do_mato';
      const dangerous=q=>predator(q)&&['calango','cururu','teiu'].includes(a.species);
      const edible=q=>ediblePrey(a,q)&&onGround(q);
      for(const b of this.physics.query({x:a.x-radius,y:a.y-radius,w:radius*2,h:radius*2})){
        const q=b.agent;if(q===a||b.kind!=='animal'||q._predated||q.sheltered||(!dangerous(q)&&!edible(q)))continue;
        const p=perceive(this.collision,a,q,profile,env);
        if(!p)continue;
        if(dangerous(q)&&(!threat||p.distance<threat.distance))threat={...p,id:q.id};
        if(edible(q)&&!targetBlocked(m,'prey:'+q.id,now)&&(!prey||p.distance<prey.distance))prey={...p,id:q.id};
      }
      if(a.species==='graxaim_do_campo'){
        for(const q of this.animals){
          if(!edible(q)||!this.present(q)||dist(a.x,a.y,q.x,q.y)>radius||targetBlocked(m,'prey:'+q.id,now))continue;
          const p=perceive(this.collision,a,q,profile,env);
          if(p&&(!prey||p.distance<prey.distance))prey={...p,id:q.id};
        }
      }
      const sound=this.sounds?.hear(this.collision,a,profile,{rain:this.rain,after:a._animalHeard||0,filter:e=>dangerous(e.source)||edible(e.source)});
      if(sound){
        a._animalHeard=sound.event;
        if(!threat&&dangerous(sound.source))threat={...sensoryMemory(sound),id:sound.source.id};
        if(!prey&&edible(sound.source)&&!targetBlocked(m,'prey:'+sound.source.id,now))prey={...sensoryMemory(sound),id:sound.source.id};
      }
      if(threat)remember(m,'threat',threat,now,12);
      if(prey)remember(m,'prey',prey,now,10);
      if(a._food&&((this.foodCooldown?.get(a._food.id)||0)>now||!this.traversable(a,a._food.x,a._food.y)||(a._food.source&&!this.resourceIndex?.near(a._food.source.x-2,(a._food.source.sortY??a._food.source.y)-2,a._food.source.x+2,(a._food.source.sortY??a._food.source.y)+2,[]).includes(a._food.source))))a._food=null;
      if(n.hunger>48&&!['gato','cachorro_do_mato'].includes(a.species)&&!a._food&&!blocked(m,'forage',now))a._food=this.foodAt(a);
      if(a._water&&!this.traversable(a,a._water.x,a._water.y))a._water=null;
      if(n.thirst>48&&a.def.behavior==='walker'&&!a._water&&!blocked(m,'drink',now))a._water=this.waterAt(a);
      const danger=recall(m,'threat',now);
      choose(m,[
        {id:'routine',score:43,reason:'exploração habitual'},
        {id:'flee',score:100,urgent:true,available:!!danger&&dist(a.x,a.y,danger.x,danger.y)<170,reason:'predador percebido'},
        needAction('hunt',n.hunger,{weight:a.species==='graxaim_do_campo'?1.08:1,available:canHunt(a,now)&&!!recall(m,'prey',now),reason:'presa percebida ou último rastro'}),
        needAction('forage',n.hunger,{available:!!a._food,reason:'alimento localizado'}),
        needAction('drink',n.thirst,{available:!!a._water,reason:'água doce localizada'}),
        needAction('rest',n.fatigue,{reason:'cansaço'})
      ],{now,hold:4+m.traits.patience*4});
    }
    if(m.plan&&m.plan.goal!==m.goal){m.plan=null;a._needStuck=0;}
    const move=(target,speed)=>{a.state='walk';a.anim=a.def.anims.walk?'walk':a.def.anims.hop?'hop':'idle';return this.step(a,target.x,target.y,speed,dt);};
    if(m.goal==='flee'){
      const q=recall(m,'threat',now);if(!q){finishPlan(m,now);return false;}
      ensurePlan(m,'flee',['escape'],now);
      a.state='flee';a.anim=a.def.anims.run?'run':a.def.anims.hop?'hop':'walk';
      this.escapeStep(a,q,a.def.runSpeed||Math.max(30,a.def.speed*2),dt);return true;
    }
    a._escape=null;a._escapeExtended=false;
    if(m.goal==='rest'){ensurePlan(m,'rest',['rest'],now);a.state='rest';a.anim='rest';a.resting=true;if(n.fatigue<25)finishPlan(m,now);return true;}
    if(m.goal==='forage'||m.goal==='drink'){
      const food=m.goal==='forage',target=food?a._food:a._water;
      if(!target||(food&&(this.foodCooldown?.get(target.id)||0)>now)){abandonPlan(m,now,8,'recurso indisponível');return false;}
      ensurePlan(m,m.goal,['approach','consume'],now,String(food?target.id:target.x+','+target.y));
      if(dist(a.x,a.y,target.x,target.y)<5){
        a.state=food?'forage':'drink';a.anim=food?(a.def.anims.eat?'eat':a.def.anims.peck?'peck':'idle'):(a.companion&&a.def.anims.stalk?'stalk':'idle');
        if(planStep(m)==='approach')nextStep(m,now);
        m.plan.elapsed+=dt;
        if(m.plan.elapsed>=2){
          if(food){n.hunger=Math.max(0,n.hunger-45);(this.foodCooldown ||= new Map()).set(target.id,now+180);a._food=null;}
          else{n.thirst=Math.max(0,n.thirst-55);a._water=null;}
          finishPlan(m,now);this.startIdle(a,1,2);
        }
      }else{if(planStep(m)==='consume'){m.plan.index=0;m.plan.elapsed=0;}const moved=move(target,Math.max(8,a.def.speed||20));if(moved<0.01&&!['planning','yield','waiting'].includes(a._nav?.status)){a._needStuck=(a._needStuck||0)+dt;if(a._needStuck>2){avoidTarget(m,resourceKey(food,target),now);if(food)a._food=null;else a._water=null;abandonPlan(m,now,4);a._thinkT=0;a._needStuck=0;}}else if(moved>=0.01)a._needStuck=0;}
      return true;
    }
    if(m.goal==='hunt'){
      if(!canHunt(a,now)){delete m.memory.prey;finishPlan(m,now);return false;}
      const last=recall(m,'prey',now);if(!last){finishPlan(m,now);return false;}
      ensurePlan(m,'hunt',['approach','search'],now,String(last.id));
      // Captura exige contato/visão atual, não apenas lembrança ou audição.
      const nearby=a.species==='graxaim_do_campo'?this.animals:[...this.physics.query({x:a.x-18,y:a.y-18,w:36,h:36})].map(b=>b.agent);
      const close=nearby.find(q=>q.id===last.id&&ediblePrey(a,q)&&onGround(q)&&this.present(q)&&dist(a.x,a.y,q.x,q.y)<18&&this.perceived(a,q.x,q.y));
      if(close){
        consumePrey(this,a,close,now,65);delete m.memory.prey;finishPlan(m,now);this.startIdle(a,3,5);if(a.species==='graxaim_do_campo')a.anim='eat';return true;
      }
      if(dist(a.x,a.y,last.x,last.y)<5){
        // procura no ponto lembrado por um instante antes de desistir
        if(planStep(m)==='approach')nextStep(m,now);m.plan.elapsed+=dt;a.state='idle';a.anim=a.def.anims.stalk?'stalk':'idle';
        if(m.plan.elapsed>1.2){delete m.memory.prey;avoidTarget(m,'prey:'+last.id,now,12);abandonPlan(m,now,5,'rastro perdido');}
        return true;
      }
      if(planStep(m)==='search'){m.plan.index=0;m.plan.elapsed=0;}
      a.state='hunt';a.anim=a.def.anims.run?'run':'walk';
      const moved=this.step(a,last.x,last.y,a.def.runSpeed||65,dt);
      if(moved>.02)a._needStuck=0;
      else if(!['planning','yield','waiting'].includes(a._nav?.status)){
        a._needStuck=(a._needStuck||0)+dt;
        if(a._needStuck>3){avoidTarget(m,'prey:'+last.id,now,12);delete m.memory.prey;abandonPlan(m,now,4,'presa inacessível');a._needStuck=0;}
      }
      return true;
    }
    return false;
  }

  tideEscape(a,dt){
    const f=this.tide;if(!f?.active||!this.physics||!this.nav||a.def.swims||a.state==='fly'||a.state==='circle'||a.alt>2||a.lift>2)return false;
    const i=f.index(a.x,a.y-1);if(!f.flooded(i)||this.harborWalkable?.(a.x,a.y-1)){if(a._tideTarget||a._compState==='tide'){const c=a.companion;if(c?.mode==='wait'&&c.anchor&&f.flooded(f.index(c.anchor.x,c.anchor.y-1))&&!this.harborWalkable?.(c.anchor.x,c.anchor.y-1))c.anchor={x:a.x,y:a.y};a._tideTarget=null;a._nav=null;a._compTarget=null;a._compThink=0;a._compState=null;a._tideRetry=0;}return false;}
    a._compState='tide';a.mind.reason='procura terra firme com a maré alta';a.resting=false;
    if(a._tideRetry>0){a._tideRetry-=dt;return true;}
    const valid=(x,y)=>this.traversable(a,x,y);let goal=a._tideTarget;
    if(goal&&(!valid(goal.x,goal.y)||Math.hypot(a.x-goal.x,a.y-goal.y)<3))goal=null;
    if(!goal){
      const decks=f.neighbors(i).filter(j=>this.harborWalkable?.((j%f.W)*T+16,Math.floor(j/f.W)*T+16));const exits=[...new Set([...decks,...f.exits(i)])];for(const j of exits){
        const x=(j%f.W)*T+16,y=Math.floor(j/f.W)*T+22;
        for(const [dx,dy] of [[0,0],[-8,0],[8,0],[0,-8],[0,8],[-8,-8],[8,8]])if(this.physics.free(a,x+dx,y+dy,...a.def.foot,valid,true)&&this.nav.segment(a,a,{x:x+dx,y:y+dy},...a.def.foot,valid)){goal={x:x+dx,y:y+dy};break;}
        if(goal)break;
      }
      a._tideTarget=goal;a._nav=null;
    }
    if(!goal){a._tideRetry=.5;a.state='idle';a.anim='idle';return true;}
    a.state='walk';a.anim='walk';
    if(this.step(a,goal.x,goal.y,Math.max(65,a.def.runSpeed||a.def.speed||30),dt)<.01){a._tideStuck=(a._tideStuck||0)+dt;if(a._tideStuck>1){a._tideTarget=null;a._tideRetry=.5;a._tideStuck=0;}}
    else a._tideStuck=0;
    return true;
  }
  updateAnimal(a, dt, px, py) {
    const def = a.def, beh = def.behavior, active = bonded(a)||this.isActive(def,a), pd = dist(a.x, a.y, px, py);
    if(this.physics&&Number.isFinite(this.minutes))advanceMind(a.mind,dt*1440/CONFIG.CLOCK.DAY_SECONDS,{rest:a.resting||a.state==='rest'||a.state==='den',moving:(['walk','flee','hop','fly'].includes(a.state)||(a.species==='graxaim_do_campo'||isBigCat(a))&&a.state==='hunt'||(beh==='penguin'||beh==='capybara'||beh==='caiman'||beh==='anaconda'||beh==='riverHunter')&&['swim','run'].includes(a.state))});
    sustainMeal(a,this.minutes);
    a.animT += dt; a.resting = false;
    if(a.species==='sarue'){
      a._freezeCooldown=Math.max(0,(a._freezeCooldown||0)-dt);
      if(a._freezeT>0){a._freezeT=Math.max(0,a._freezeT-dt);a.state='rest';a.anim='rest';a.resting=true;a.fleeT=0;return;}
    }
    if(a._alertT>0)a._alertT=Math.max(0,a._alertT-dt);
    if(a._boaHeldUntil>this._t){a.state='idle';a.anim='idle';return;}
    if(juvenileMammalStep(this,a,dt,px,py,active))return;
    if(beh==='bigcat'){bigCatStep(this,a,dt,px,py);return;}
    if(beh==='riverHunter'){riverHunterStep(this,a,dt,px,py);return;}
    if(beh==='anaconda'){anacondaStep(this,a,dt,px,py);return;}
    if(beh==='serpent'){boaStep(this,a,dt,px,py);return;}
    if(beh==='caiman'){caimanStep(this,a,dt,px,py);return;}
    if(beh==='capybara'){capybaraStep(this,a,dt,px,py);return;}
    if(beh==='penguin'){penguinStep(this,a,dt,px,py);penguinDiveStep(this,a,dt);return;}
    if(beh==='crab'){crabStep(this,a,dt,this._player||{x:px,y:py});return;}
    if(beh==='walker'&&this.tideEscape(a,dt))return;
    if (beh === 'ambush') { this.updateAmbush(a, dt, px, py); return; }
    if (def.shelter && this.updateShelter(a, dt, px, py, active)) return;     // 0.2.2: abrigo (toca de lajedo, fresta de pedra)
    // ---- em voo ----
    if (a.state === 'fly') {
      const f = a.flight; f.t += dt; const u = Math.min(1, f.t / f.T);
      a.x = f.x0 + (f.x1 - f.x0) * u; a.y = f.y0 + (f.y1 - f.y0) * u; a.lift = f.l0 + (f.l1 - f.l0) * u;
      a.alt = Math.sin(Math.PI * u) * (def.alt || 30);
      if (u >= 1) { a.alt = 0; a.flight = null; if (def.habitat.on === 'perch') { a.homeX = a.x; a.homeY = a.y; } this.startIdle(a); }
      return;
    }
    // ---- morcego à noite: voa em círculos perto de casa ----
    if (beh === 'flyer' && a.hang) {
      if (active) {
        a.state = 'circle'; a.anim = 'fly'; a.lift = 0;
        const r = 50 + (a.id % 4) * 12, w = 1.1 + (a.id % 3) * 0.25, ph = a.animT * w;
        const nx = a.homeX + Math.cos(ph) * r, ny = a.homeY + 20 + Math.sin(ph) * r * 0.5;
        a.facing = nx > a.x ? 1 : -1; a.x = nx; a.y = ny; a.alt = 34 + Math.sin(ph * 2) * 6;
        return;
      }
      if (a.state === 'circle') { a.x = a.homeX; a.y = a.homeY; a.alt = 0; a.lift = a.homeLift ?? a.lift; }
      a.homeLift ??= a.lift; a.lift = a.homeLift; a.state = 'rest'; a.anim = 'rest'; a.resting = true; return;
    }
    // ---- medo ----
    let sensed=null;
    if(this.physics){
      a._playerSenseT=(a._playerSenseT||0)-dt;
      if(a._playerSenseT<=0){
        a._playerSenseT=.16+(a.id%5)*.025;
        const profile=animalSenses(a);
        const player=this._player||{x:px,y:py};
        const sight=perceive(this.collision,a,player,{...profile,vision:Math.min(profile.vision,def.fear)},{dark:this.night,rain:this.rain,lit:this.playerLit});
        const heard=this.sounds?.hear(this.collision,a,profile,{rain:this.rain,after:a._playerHeard||0,filter:e=>e.source===this._player});
        if(heard)a._playerHeard=heard.event;
        sensed=a.def.familiar&&heard&&['tool','bow','impact','run'].includes(heard.kind)?heard:sight||heard;
        if(!sensed&&(isBoaPrey(a)||anacondaPrey({young:false},a))){
          const reach=Math.min(62,profile.vision);
          for(const b of this.physics.query({x:a.x-reach,y:a.y-reach,w:reach*2,h:reach*2})){
            const q=b.agent;
            if(!q||!onGround(q)||!(q?.species==='jiboia'&&isBoaPrey(a)&&!(q.boaDigestUntil>this.minutes)||q?.species==='sucuri'&&anacondaPrey(q,a)&&!(q.mealUntil>this.minutes)))continue;
            const threat=perceive(this.collision,a,{x:q.x,y:q.y,visualFactor:q.species==='sucuri'?.55:boaVisibility(q)},{...profile,vision:reach},{dark:this.night,rain:this.rain});
            if(threat){sensed={...threat,predator:true};break;}
          }
        }
        if(!sensed){
          const reach=profile.vision;
          for(const b of this.physics.query({x:a.x-reach,y:a.y-reach,w:reach*2,h:reach*2})){
            const q=b.agent;if(!isBigCat(q)||!bigCatPrey(q,a)||!onGround(q))continue;
            const threat=perceive(this.collision,a,{x:q.x,y:q.y,visualFactor:catVisibility(q,this.night)},profile,{dark:this.night,rain:this.rain});
            if(threat){sensed={...threat,predator:true};break;}
          }
        }
        if(!sensed&&a.species==='gralha_azul'){
          // Aves percebem o graxaim por percepção real; não conhecem a posição por magia.
          for(const b of this.physics.query({x:a.x-profile.vision,y:a.y-profile.vision,w:profile.vision*2,h:profile.vision*2})){
            const q=b.agent;
            if(q?.species!=='graxaim_do_campo'||!onGround(q))continue;
            const threat=perceive(this.collision,a,q,profile,{dark:this.night,rain:this.rain});
            if(threat){sensed={...threat,predator:true};break;}
          }
        }
        if(!sensed&&isBird(a)){
          const alarm=this.sounds?.hear(this.collision,a,profile,{rain:this.rain,after:a._birdAlarmHeard||0,filter:e=>e.kind==='bird_alarm'&&e.source?.species===a.species});
          if(alarm){a._birdAlarmHeard=alarm.event;sensed={...alarm,alarm:true};}
        }
        if(!sensed&&a.def.herd&&a.herd!=null){
          const alarm=this.sounds?.hear(this.collision,a,profile,{rain:this.rain,after:a._herdAlarmHeard||0,filter:e=>e.kind==='herd_alarm'&&e.source?.species===a.species&&e.source.herd===a.herd});
          if(alarm){a._herdAlarmHeard=alarm.event;const {threat,...sound}=alarm;sensed={...sound,x:threat?.x??alarm.x,y:threat?.y??alarm.y,alarm:true};}
        }
        if(!sensed||bonded(a)){
          const bee=this.sounds?.hear(this.collision,a,profile,{rain:this.rain,after:a._beeAlarmHeard||0,filter:e=>e.kind==='bee_alarm'});
          if(bee){a._beeAlarmHeard=bee.event;sensed={...bee,bee:true};}
        }
        // Um passo furtivo fraco pode provocar atenção sem fuga imediata.
        if(!sight&&heard&&['crouch','crawl'].includes(heard.kind)&&heard.strength<.16&&!(a.fleeT>0)&&!a._alertT){
          a._alertT=.65;a._senseFace=[heard.x-a.x,heard.y-a.y];a.facing=heard.x>=a.x?1:-1;
          if(Number.isFinite(this.minutes))remember(a.mind,'player',sensoryMemory(heard),this.minutes,8);
          sensed=null;
        }
      }
    }else if(pd<def.fear&&(pd<=def.fear*.55||this.perceived(a,px,py)))sensed={x:px,y:py,sense:'vision'};
    if(bonded(a)){
      // A voz, passos e ferramentas do dono não são predadores; enxames continuam ameaças.
      if(!sensed?.bee)sensed=null;
      if(this.offer?.id===a.id&&familiarizeStep(this,a,dt,true,!!sensed))return;
      if(!sensed&&!(a.fleeT>0)&&companionStep(this,a,dt,this._player||{x:px,y:py},this.companionLand!==false))return;
    }
    if(a.def.familiar&&!bonded(a)){
      const danger=!!(sensed?.bee||['tool','bow','impact','run'].includes(sensed?.kind));
      if(danger&&sensed?.kind!=='run'&&!sensed?.bee&&(a._fearTrustAt??-Infinity)<=this.minutes-15){
        frightenFamiliar(a,this.minutes);a._fearTrustAt=this.minutes;
      }
      if(familiarizeStep(this,a,dt,active,danger))return;
      // Um indivíduo tolerante não dispara fuga só de ver o jogador calmo.
      // Continua reagindo a contato muito próximo, ameaça e sons agressivos.
      if(!danger&&this.familiarContext?.calm&&(a.familiarity?.trust||0)>=45&&pd>=14)sensed=null;
    }
    // Dormir não concede conhecimento de quem está atrás de uma parede.
    if(!active){
      a.resting=true;
      if(!this.physics&&!(def.flee==='run'&&pd<def.fear*.6&&beh==='walker'))sensed=null;
      if(!sensed&&!(a.fleeT>0)){a._escape=null;a._escapeExtended=false;a.state='rest';a.anim='rest';a.alpha=1;return;}
    }
    if (sensed || a.fleeT > 0) {
      if (sensed) { if(a.def.herd&&!sensed.alarm&&!sensed.bee&&!(a.fleeT>0)){const e=this.sounds?.emit(a,'herd_alarm',a.x,a.y,175,1.2);if(e)e.threat={x:sensed.x,y:sensed.y};} if(isBird(a)){if(!sensed.alarm&&!sensed.bee&&!(a.fleeT>0))this.sounds?.emit(a,'bird_alarm',a.x,a.y,125);a._birdThinkT=0;} if(a.mind.plan){a.mind.plan=null;a.mind.hold=0;} a._alertT=0; a.fleeT = Math.max(a.fleeT || 0,a.def.herd?3.0:1.0); a.lastThreat={x:sensed.x,y:sensed.y}; if(Number.isFinite(this.minutes))remember(a.mind,sensed.bee||sensed.predator?'threat':'player',sensoryMemory(sensed),this.minutes,20); }
      a.fleeT -= dt;
      if (def.flee === 'hide') { a.state = 'hide'; a.anim = 'hide'; a.timer = 2.5; return; }
      if (def.flee === 'dive') { a.alpha = 0.25; a.timer = 2; }
      if (def.flee === 'fly') {
        if (def.habitat.on === 'perch') {                                  // coruja: voa para outro poleiro (de dia só vira a cabeça)
          if (!active) { a.anim = 'look'; return; }
          const t = this.pickPerch(a); if (t) { this.startFlight(a, t, t.lift); return; }
          return;
        }
        const t = isBird(a)&&a.lastThreat?this.escapeLanding(a,a.lastThreat):this.pickTarget(a,180,320,a.x,a.y); if (t) { this.startFlight(a, t, 0); a.fleeT = 0; return; }
      }
      if (def.flee === 'run' || def.flee === 'hop' || def.flee === 'dive') {
        const ax = a.x - (a.lastThreat?.x??a.x-1), ay = a.y - (a.lastThreat?.y??a.y), L = Math.sqrt(ax * ax + ay * ay) || 1;
        const tx = a.x + ax / L * 80, ty = a.y + ay / L * 80;
        if (def.flee === 'hop') { if (a.state !== 'hop'||a.timer<=0) { a.state = 'hop'; a.anim = 'hop'; a.animT = 0; a.timer = 0.5; a.target = { x: tx, y: ty }; } a.timer-=dt;this.step(a,a.target.x,a.target.y,(def.hop||20)/.5,dt);return; }
        else { a.state = 'flee'; a.anim = def.anims.run ? 'run' : 'walk'; const sp = (def.runSpeed || def.speed * 2) * a.speedMul;
          // encurralado (parede de água, tronco): tenta escapar de lado em vez de ficar parado
          if(beh==='walker'&&this.physics&&this.nav&&this.solid(a)){const threat=a.lastThreat||{x:px,y:py},moved=this.escapeStep(a,threat,sp,dt);
            if(a.species==='sarue'){
              a._cornerT=moved>.01?0:(a._cornerT||0)+dt;
              if(a._cornerT>.75&&dist(a.x,a.y,threat.x,threat.y)<40&&!a._freezeCooldown){
                a._freezeT=2.5+a.rng()*1.5;a._freezeCooldown=18;a._cornerT=0;a.fleeT=0;a._escape=null;a.state='rest';a.anim='rest';a.resting=true;
              }
            }return;}
          if (this.step(a, tx, ty, sp, dt) < 0.01) { a.stuck += dt; const ang = Math.atan2(ay, ax);
            for (const k of [1, -1, 2, -2]) { const b = ang + k * Math.PI / 3; if (this.step(a, a.x + Math.cos(b) * 80, a.y + Math.sin(b) * 80, sp, dt) > 0.01) { a.stuck = 0; break; } } }
          return; }
      }
    }
    if(a.species==='sarue')a._cornerT=0;
    if(a.mind.goal!=='flee'){a._escape=null;a._escapeExtended=false;}
    if (a.alpha < 1 && a.timer <= 0) a.alpha = Math.min(1, a.alpha + dt);
    // ---- comportamento normal ----
    if(a._alertT>0){a.state='idle';a.anim=def.anims.look?'look':'idle';return;}
    if(this.mindStep(a,dt,px,py,active))return;
    if(a.def.herd&&a.herd!=null&&this.physics){
      a._herdT=(a._herdT||0)-dt;
      if(a._herdT<=0){
        a._herdT=1.1+(a.id%7)*.08;
        const peers=[...this.physics.query({x:a.x-280,y:a.y-280,w:560,h:560})].map(b=>b.agent).filter(q=>q!==a&&q.herd===a.herd&&q.species===a.species&&!q._predated&&(q.fleeT||0)<=0);
        if(peers.length){
          const cx=peers.reduce((v,q)=>v+q.x,0)/peers.length,cy=peers.reduce((v,q)=>v+q.y,0)/peers.length,d=dist(cx,cy,a.x,a.y);
          if(d>135&&d<280){
            const ang=a.rng()*Math.PI*2,r=38+a.rng()*30, q={x:cx+Math.cos(ang)*r,y:cy+Math.sin(ang)*r};
            if(this.tileOk(a,q.x,q.y)&&this.physics.free(a,q.x,q.y,...def.foot)){a.state='walk';a.anim='walk';a.target=q;a.timer=5+a.rng()*3;}
          }
        }
      }
    }
    a.timer -= dt;
    switch (a.state) {
      case 'hop': {
        const t = a.target; if (t) this.step(a, t.x, t.y, (def.hop || 20) / 0.5, dt);
        if (a.timer <= 0) this.startIdle(a, 1.5, 4);
        return;
      }
      case 'walk': {
        if(!a.target){this.startIdle(a);return;}
        const sp = def.speed * a.speedMul, moved = this.step(a, a.target.x, a.target.y, sp, dt);
        const planning=['planning','yield','waiting'].includes(a._nav?.status);
        if(planning)a.timer+=dt;
        else if (moved < sp * dt * 0.2) a.stuck += dt; else a.stuck = 0;
        if (dist(a.x, a.y, a.target.x, a.target.y) < 2 || a.stuck > 0.6 || a.timer <= 0) { a.stuck = 0; this.startIdle(a); }
        return;
      }
      default: {
        if (a.state === 'hide' || a.state === 'flee' || a.state === 'rest') this.startIdle(a, 0.8, 2);
        if (a.timer > 0) return;
        if (beh === 'walker' || beh === 'wader' || beh === 'swimmer') {
          const coldWalker=a.species==='veado_campeiro'||a.species==='graxaim_do_campo';
          const t = this.pickTarget(a,coldWalker?40:20,def.home*(coldWalker?.85:.6));
          if (t) { a.state = 'walk'; a.anim = def.anims.walk ? 'walk' : 'swim'; a.animT = 0; a.target = t; a.timer = coldWalker?18:12; } else this.startIdle(a);
        } else if (beh === 'hopper' || (beh === 'flyer' && def.habitat.on !== 'perch')) {
          // Gralhas patrulham espontaneamente entre árvores, mesmo saciadas.
          if(a.species==='gralha_azul'&&a.rng()<.48){const q=this.pickTarget(a,55,def.home*.9);if(q){this.startFlight(a,q,0);return;}}
          const t = this.pickTarget(a, 8, Math.max(20, def.home * 0.4));
          if (t) { a.state = 'hop'; a.anim = 'hop'; a.animT = 0; a.timer = 0.45; a.target = t; } else this.startIdle(a);
        } else if (beh === 'flyer' && def.habitat.on === 'perch' && active && a.rng() < 0.25) {
          const t = this.pickPerch(a); if (t) this.startFlight(a, t, t.lift); else this.startIdle(a, 4, 9);
        } else this.startIdle(a, 3, 8);
      }
    }
  }
  // ---- 0.2.2: abrigos. calango (noite e chuva), saruê (dia e chuva) e tatu-bola (chuva) vão até a boca da toca mais próxima (def.shelter.range px) e somem lá dentro;
  //   saem quando o tempo e a hora voltam. Longe de toca, ou com o jogador perto (def.fear), o bicho faz o de sempre. Devolve true se tratou o quadro.
  denList() { return this._dens ||= this.world.objects.filter(o => OBJECT_DEFS[o.type] && OBJECT_DEFS[o.type].den).map(o => { const d = OBJECT_DEFS[o.type].den; return { x: o.x + d.dx * (o.flip ? -1 : 1), y: o.y + d.dy }; }); }
  nearestDen(a, range) { let best = null, bd = range; for (const d of this.denList()) { const e = dist(a.x, a.y, d.x, d.y); if (e < bd) { bd = e; best = d; } } return best; }
  updateShelter(a, dt, px, py, active) {
    if (a.emerging) { a.alpha = Math.min(1, a.alpha + dt * 1.5); if (a.alpha >= 1) a.emerging = false; }               // saiu da toca: aparece em ~0,7 s, andando
    const def = a.def, S = def.shelter, wants = (S.rain && this.rain) || (S.when === 'night' ? this.night : S.when === 'day' ? !this.night : false) || !active && S.inactive;
    if (a.state === 'den') {
      if (wants) { a.alpha = 0; a.sheltered = true; a.resting = true; return true; }
      a.sheltered = false; a.den = null; a.alpha = 0.02; a.emerging = true; this.startIdle(a, 0.5, 2); return false;               // saiu: aparece aos poucos (o `alpha` sobe sozinho)
    }
    if (!wants || dist(a.x, a.y, px, py) < def.fear) { if (a.state === 'toden') { a.den = null; this.startIdle(a, 0.5, 1.5); } return false; }
    if (!a.den || a.den.t < this._t - 8) { const d = this.nearestDen(a, S.range); a.den = d ? { ...d, t: this._t } : false; }
    if (!a.den) return false;                                                                                               // sem toca por perto: fica onde está
    if (dist(a.x, a.y, a.den.x, a.den.y) <= 8) { a.state = 'den'; a.anim = 'rest'; a.sheltered = true; a.alpha = 0; a.resting = true; return true; }
    a.state = 'toden'; a.anim = def.anims.run ? 'run' : 'walk'; const moved = this.step(a, a.den.x, a.den.y, (def.runSpeed || def.speed * 2) * 0.7 * a.speedMul, dt);
    if(['planning','yield','waiting'].includes(a._nav?.status))return true;
    if (moved < 0.02) { a.stuck += dt; if (a.stuck > 1.2) { a.stuck = 0; a.den = false; a.state = 'idle'; return false; } } else a.stuck = 0;
    return true;
  }
  // Emboscada (cascavel, escorpião): não andam. Repouso -> alerta (você chegou perto) -> chocalho/pinças (último aviso, `windup` segundos)
  // -> bote (pica se você ainda estiver ao alcance) -> recuo -> repouso. Se você se afasta, ele volta ao repouso. Escorpião fica escondido (alpha 0) até chegar perto.
  perceived(a,x,y) {return lineOfSight(this.collision,a.x,a.y-2,x,y-2);}
  updateAmbush(a, dt, px, py) {
    const A = a.def.ambush, pd = dist(a.x,a.y,px,py) <= A.warn+18 && this.perceived(a,px,py) ? dist(a.x, a.y, px, py) : Infinity; a.cd = Math.max(0, (a.cd || 0) - dt); a.timer = (a.timer || 0) - dt;
    const face = () => { if (Math.abs(px - a.x) > 1) a.facing = px > a.x ? 1 : -1; };
    const toRest = () => { a.state = 'rest'; a.anim = 'rest'; a.animT = 0; a.resting = true; a.alpha = A.hidden ? 0 : 1; };
    switch (a.state) {
      case 'strike':
        if (!a.struck && a.timer <= A.strikeT * 0.5) { a.struck = true; if (pd <= A.strike + 8) this.events.push({ kind: 'bite', a }); }
        if (a.timer <= 0) { a.state = 'recoil'; a.anim = 'recoil'; a.animT = 0; a.timer = A.recoilT; }
        return;
      case 'recoil': if (a.timer <= 0) { toRest(); a.cd = A.cooldown; } return;
      case 'rattle': {
        face(); a.rattleT += dt;
        if (pd > A.warn + 18) { toRest(); return; }
        if (pd <= A.strike && a.rattleT >= A.windup && a.cd <= 0) { a.state = 'strike'; a.anim = 'strike'; a.animT = 0; a.timer = A.strikeT; a.struck = false; }
        return; }
      case 'alert':
        face(); if (pd > A.warn + 18) { toRest(); return; }
        if (pd <= A.rattle) { a.state = 'rattle'; a.anim = 'rattle'; a.animT = 0; a.rattleT = 0; this.sounds?.emit(a,'rattle',a.x,a.y); }
        return;
      default:
        if (a.state !== 'rest') toRest();
        a.resting = true; a.alpha = A.hidden ? 0 : 1;
        if (pd <= (A.hidden ? A.reveal : A.warn) && a.cd <= 0) { a.state = 'alert'; a.anim = 'alert'; a.animT = 0; a.alpha = 1; a.resting = false; face(); this.events.push({ kind: 'warn', a }); }
    }
  }
  drainEvents() { const e = this.events; this.events = []; return e; }
  pickPerch(a) {
    this.perches ||= {};                                      // poleiros por espécie (coruja e morcego usam tipos diferentes)
    const cand = this.perches[a.species] || (this.perches[a.species] = this.world.objects.filter(o => (a.def.habitat.perch || []).includes(o.type)));
    for (let k = 0; k < 10 && cand.length; k++) {
      const o = cand[Math.floor(a.rng() * cand.length)], d = dist(o.x, o.y, a.x, a.y);
      if (d < 120 || d > a.def.home) continue;
      return { x: o.x, y: o.y + 1, lift: Math.round(0.9 * (o.type === 'tree_stump' || o.type === 'hive_quiet' ? 27 : o.type === 'rock_l' ? 38 : 60)) };
    }
    return null;
  }

  update(dt, player, camX, camY, vw, vh) {
    this._t = (this._t || 0) + dt; this._player=player;
    if(this.animals.some(bonded))recordTrail(this,player,this.companionLand!==false);
    const R = this.radius, x0 = camX - R, y0 = camY - R, x1 = camX + vw + R, y1 = camY + vh + R; let n = 0;
    for (const a of this.animals) {
      if(a._predated&&Number.isFinite(this.minutes)&&this.minutes>=a._returnAt){
        a._predated=false;a._escape=null;a._escapeExtended=false;a.x=a.homeX;a.y=a.homeY;a.hp=null;a.fleeT=0;a._alertT=0;a.flight=null;a.alt=0;
        a.mind.plan=null;a.mind.goal='routine';a.mind.hold=0;a.mind.memory={};a._birdFood=null;a._birdWater=null;a._thinkT=0;a._birdThinkT=0;
        if(a.def.behavior==='caiman'){a._caiman=null;a._nav=null;a._avoid=null;}
        if(a.def.behavior==='capybara'){a._capy=null;a._capyPlan=null;a._nav=null;a._avoid=null;}
        this.startIdle(a);
      }
      if (!bonded(a)&&(a.x < x0 || a.x > x1 || a.y < y0 || a.y > y1)) continue;
      if (!this.present(a)||a.companion?.aboard||a.companion?.shelter) continue;
      n++;a._lastSimulatedAt=this.minutes;
      if(this.physics && a._blockedSpawn)continue;
      const ox=a.x,oy=a.y;
      if(!this.companionShelterStep?.(a,dt))this.updateAnimal(a,dt,player.x,player.y);else if(!a.companion?.shelter)advanceMind(a.mind,dt*1440/CONFIG.CLOCK.DAY_SECONDS,{rest:a.resting,moving:a.state==='walk'});
      trackColdActivity(a,dt,dist(ox,oy,a.x,a.y));
      if(a.species==='lontra')trackOtter(a,ox,oy);
      if(a.def.behavior==='anaconda')trackAnaconda(a,ox,oy);
      if(a.def.behavior==='serpent')trackSerpent(a,ox,oy);
      if(QUADRUPED_WALK[a.species]){
        const dx=a.x-ox,dy=a.y-oy,d=Math.hypot(dx,dy);
        a.walkMoving=d>.01&&d<80;
        if(a.walkMoving){a.walkDir=quadrupedDirection(dx,dy,a.walkDir);a.walkDistance=(a.walkDistance||0)+d;}
        else if(a._senseFace)a.walkDir=quadrupedDirection(...a._senseFace,a.walkDir);
      }
      if(this.sounds&&!a.sheltered&&!a._predated&&a.def.behavior!=='serpent'&&a.def.behavior!=='anaconda'){
        if(this.solid(a))this.sounds.moved(a,a.x-ox,a.y-oy,a.state==='flee'||a.state==='hunt'?'run':'step',8,a.state==='flee'?80:a._cat?.phase==='stalk'?12:45);
        if(a.state==='rattle'||a.anim==='call'){
          a._callT=(a._callT||0)-dt;if(a._callT<=0){a._callT=.8;this.sounds.emit(a,a.state==='rattle'?'rattle':'call',a.x,a.y);}
        }else a._callT=0;
      }
      if(this.physics){
        const [w,h]=a.def.foot;
        if(this.solid(a)){
          const p=this.physics.materialize(a,a.x,a.y,w,h,(x,y)=>this.traversable(a,x,y),this._t,48,(a.def.behavior==='penguin'||a.def.behavior==='capybara'||a.def.behavior==='caiman'||a.def.behavior==='anaconda'||a.def.behavior==='riverHunter'||isBigCat(a))?r=>r.owner!=='water':null);
          if(p){a.x=p.x;a.y=p.y;this.physics.set(a,w,h,'animal');}
          else{this.physics.remove(a);a._blockedSpawn=true;}
        }else this.physics.remove(a);
      }
    }
    this.active = n;
  }

  // animais e sinais cuja figura aparece na janela, em ordem de y
  visible(x0, y0, x1, y1, out = this._vis) {
    out.length = 0;
    for (const a of this.animals) { if (!this.present(a) || a.companion?.aboard || a.companion?.shelter || a.sheltered || a._blockedSpawn) continue; const [cw, ch] = a.cell, top = a.y - a.lift - a.alt - ch - (a.def.behavior==='serpent'?20:0);
      if (a.x + cw / 2 + (a.def.behavior==='serpent'?48:0) >= x0 && a.x - cw / 2 - (a.def.behavior==='serpent'?48:0) <= x1 && top <= y1 && a.y + (['serpent','anaconda'].includes(a.def.behavior)?48:a.def.behavior==='riverHunter'?16:4) >= y0) out.push(a); }
    for (const p of this.props) if (!p.hidden && !(['uca_burrow','guaiamum_burrow','oyster_bed'].includes(p.kind)&&this.tide?.flooded(this.tide.index(p.x,p.y-1))) && p.x + 24 >= x0 && p.x - 24 <= x1 && p.y - 20 <= y1 && p.y + 4 >= y0) out.push(p);
    out.sort((a, b) => a.sortY - b.sortY || a.id - b.id);
    return out;
  }

  // alvo de interação: animal ou sinal mais perto dos pés (até range px)
  nearest(px, py, range) {
    let best = null, bd = range;
    for (const a of this.animals) { if (a.companion?.aboard || a.companion?.shelter || a.sheltered || a._blockedSpawn || penguinSubmerged(a) || a.def.behavior==='riverHunter'&&a.state==='dive' || a.alt > 4 || a.lift > 12 || !this.present(a) || (a.def.ambush && a.def.ambush.hidden && a.state === 'rest')) continue; const d = dist(a.x, a.y, px, py); if (d < bd) { bd = d; best = a; } }
    for (const p of this.props) { if (p.hidden || p.sheltered || (['uca_burrow','guaiamum_burrow','oyster_bed'].includes(p.kind)&&this.tide?.flooded(this.tide.index(p.x,p.y-1))||best?.def.behavior==='crab'&&best.id===p.animalId)) continue; const d = dist(p.x, p.y, px, py); if (d < bd) { bd = d; best = p; } }
    return best ? { target: best, dist: bd } : null;
  }

  // ---------------- desenho ----------------
  drawEntity(ctx,e,assets){
    const scale=e.renderScale||1;
    if(scale===1)return this.drawEntityNative(ctx,e,assets);
    // Transforma apenas o render, mantendo o mesmo atlas e o ponto de apoio.
    const x=e.x,y=e.y-(e.lift||0)-(e.alt||0);
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.translate(-x,-y);
    try{return this.drawEntityNative(ctx,e,assets);}finally{ctx.restore();}
  }
  drawEntityNative(ctx, e, assets) {
    if (e.kind && (e.imgKey || e.def.img)) {                         // 0.2.1: sinal com imagem própria (ninho de calango, toca)
      const im = assets[e.imgKey || e.def.img]; if (im) ctx.drawImage(im, Math.round(e.x - im.width / 2), Math.round(e.y - im.height)); return;
    }
    if (e.kind) {                                                   // sinal estático (ninho, ovos, egagrópilo)
      const d = e.def;
      if (d.nest && assets[d.nest]) { const left = (e.n || 1) - (e.taken || 0), nm = assets[left > 0 ? d.nest : d.nest.replace(/_a$/, '_b')] || assets[d.nest], ex = Math.round(e.x - nm.width / 2), ey = Math.round(e.y - nm.height + 4); ctx.drawImage(nm, ex, ey);   // ovo(s) de coruja dentro do ninho (toco), de 1 a 3
        const im0 = assets.animals[d.sheet], [cw0, ch0] = ANIMAL_SPRITES[d.sheet].cell, fi0 = FRAME[d.sheet][d.frame];
        for (let k = 0; k < left; k++) ctx.drawImage(im0, fi0 * cw0, 0, cw0, ch0, Math.round(e.x - cw0 / 2) + (left === 1 ? 0 : [[-4, 3], [4, 3], [0, -1]][k][0]), Math.round(e.y - ch0 - 20) + (left === 1 ? 0 : [[-4, 3], [4, 3], [0, -1]][k][1]), cw0, ch0); return; }
      const img = assets.animals[d.sheet], [cw, ch] = ANIMAL_SPRITES[d.sheet].cell, fi = FRAME[d.sheet][e.kind==='oyster_bed'&&this.oysterDepleted?.(e)?'sparse':d.frame];
      if (e.water) ctx.globalAlpha = 0.85;
      ctx.drawImage(img, fi * cw, 0, cw, ch, Math.round(e.x - cw / 2), Math.round(e.y - ch), cw, ch); ctx.globalAlpha = 1; return;
    }
    const a=e,spec=QUADRUPED_WALK[a.species],directional=assets.quadrupeds?.[a.variant==='melanistic'?'onca_preta':a.species]||assets.quadrupeds?.[a.species];
    if(spec&&directional&&(a.def.directionalOnly||a.walkMoving||['idle','walk','run','accepting'].includes(a.anim)||a.state==='curious'||a.state==='accepting')){
      const [cw,ch]=spec.cell,[ax,ay]=spec.anchor,gx=Math.round(a.x),gy=Math.round(a.y);
      const {row,col,flip}=quadrupedWalkFrame(spec,a.walkDir,a.walkDistance,a.walkMoving);
      const cat=isBigCat(a),swim=cat&&this.freshAt(Math.floor(a.x/T),Math.floor((a.y-1)/T));
      const pose=cat?(a.anim==='strike'?2:a.state==='rest'?1:a._cat?.phase==='stalk'&&!a.walkMoving?0:null):quadrupedPose(a),
        poseAtlas=assets.quadrupedPoses?.[a.variant==='melanistic'?'onca_preta':a.species];
      const usePose=poseAtlas&&pose!==null&&!swim;
      ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.ellipse(gx,gy-1,10,3,0,0,Math.PI*2);ctx.fill();
      ctx.save();ctx.globalAlpha=a.alpha;ctx.translate(gx,gy);if(flip)ctx.scale(-1,1);
      const frame=usePose?pose:col,im=usePose?poseAtlas:directional;
      if(swim){ // Submerge a parte inferior, mantém acima d'água somente dorso e cabeça.
        ctx.drawImage(im,frame*cw,row*ch,cw,ch-15,-ax,-ay+15,cw,ch-15);
        ctx.strokeStyle='rgba(205,238,228,.55)';ctx.beginPath();ctx.ellipse(0,-3,19,4,0,0,Math.PI*2);ctx.stroke();
      }else ctx.drawImage(im,frame*cw,row*ch,cw,ch,-ax,-ay,cw,ch);
      ctx.restore();return;
    }
    if(a.def.behavior==='riverHunter')return drawRiverHunter(ctx,a,assets,riverWater(this,a.x,a.y));
    if(a.def.behavior==='anaconda')return drawAnaconda(ctx,a,assets,anacondaWater(this,a.x,a.y));
    if(a.def.behavior==='serpent'&&drawSerpent(ctx,a,assets.serpentWalk))return;
    if(a.def.directionalOnly)return; // atlas obrigatório na versão completa
    const direction=freshwaterDirection(a),vertical=direction&&assets.animals[a.sheet+'_'+direction];
    if(vertical){
      const [cw,ch]=FRESHWATER_VERTICAL[a.sheet],gx=Math.round(a.x),gy=Math.round(a.y),
        wet=a.species==='jacare'?caimanWater(this,a.x,a.y):capybaraWater(this,a.x,a.y),
        fi=freshwaterFrame(a,wet),surface=Math.round(ch*.76),
        h=wet&&fi>=8?surface:ch,
        anchor=a.species==='jacare'?Math.round(h*(wet?.65:direction==='n'?.70:.88)):h;
      if(wet){ctx.save();ctx.strokeStyle='rgba(220,240,255,.32)';ctx.beginPath();ctx.ellipse(gx,gy,cw*.34,2,0,0,Math.PI*2);ctx.stroke();}
      else{ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(gx,gy-1,cw*.31,2,0,0,Math.PI*2);ctx.fill();}
      ctx.drawImage(vertical,fi*cw,0,cw,h,gx-cw/2,gy-anchor+(wet?2:0),cw,h);
      if(wet)ctx.restore();return;
    }
    const [cw,ch]=ANIMAL_SPRITES[a.sheet].cell,fi=a.frameIndex(),img=(a.facing<0?assets.animalsFlipped:assets.animals)[a.sheet];
    const gx = Math.round(a.x), gy = Math.round(a.y);
    if(a.def.behavior==='caiman'&&caimanWater(this,a.x,a.y)){
      const warning=['alert','bite'].includes(a.anim),h=warning?ch:Math.round(ch*22/34),frame=warning?fi:a.state==='idle'?12:12+Math.floor(a.animT*5)%4;
      ctx.save();ctx.strokeStyle='rgba(220,240,255,.32)';ctx.beginPath();ctx.ellipse(gx,gy,cw*.43,2,0,0,Math.PI*2);ctx.stroke();
      ctx.drawImage(img,frame*cw,0,cw,h,gx-cw/2,gy-h+2,cw,h);ctx.restore();return;
    }
    if (a.def.behavior==='capybara'&&capybaraWater(this,a.x,a.y)){
      const h=Math.round(ch*22/34),frame=12+Math.floor(a.animT*6)%4;
      ctx.save();ctx.strokeStyle='rgba(220,240,255,.48)';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(gx,gy,cw*.43,3,0,0,Math.PI*2);ctx.stroke();
      ctx.drawImage(img,frame*cw,0,cw,h,gx-cw/2,gy-h+2,cw,h);ctx.restore();return;
    }
    if (a.def.behavior==='penguin'&&penguinWater(this,a.x,a.y)){
      const depth=a._penguinDepth||.30,sub=Math.round(depth*22),keep=ch-sub;
      const swimFrame=8+Math.floor(a.animT*8)%4;
      // Plano da água fixo: baixa o corpo e recorta tudo abaixo da
      // superfície. Nada de sprite inteiro flutuando acima da água.
      ctx.save();
      ctx.strokeStyle=depth>.85?'rgba(220,240,255,.22)':'rgba(220,240,255,.46)';
      ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(gx,gy-1,cw*.43,3,0,0,Math.PI*2);ctx.stroke();
      if(depth<.85&&keep>0)ctx.drawImage(img,swimFrame*cw,0,cw,keep,gx-cw/2,gy-keep+2,cw,keep);
      else{
        // Mergulho profundo: somente silhueta tênue sob a superfície
        // e pequenas bolhas; o animal não vira um alvo interativo.
        ctx.globalAlpha=.13;ctx.drawImage(img,swimFrame*cw,0,cw,ch,gx-cw/2,gy-ch+sub+2,cw,ch);ctx.globalAlpha=1;
        ctx.fillStyle='rgba(225,244,249,.58)';
        for(let j=0;j<3;j++){const t=(a.animT*2+j*.34)%1;ctx.beginPath();ctx.arc(gx-a.facing*(8+j*5),gy-3-t*4,1+j%2,0,2*Math.PI);ctx.fill();}
      }
      ctx.restore();return;
    }
    if (a.def.behavior !== 'swimmer' && !a.hang) {                   // sombra no chão (mesmo voando)
      const w = Math.max(4, Math.round(cw * (a.alt > 2 ? 0.3 : 0.42)));
      ctx.fillStyle = `rgba(0,0,0,${a.alt > 2 ? 0.12 : 0.2})`; ctx.beginPath(); ctx.ellipse(gx, gy - 1, w / 2, Math.max(1.5, w / 6), 0, 0, Math.PI * 2); ctx.fill();
    }
    const top = gy - Math.round(a.lift + a.alt) - ch + (a.hang && a.state !== 'circle' ? ch : 0);   // morcego pendurado: o topo do sprite fica no galho
    if (a.def.swims && this.freshAt(Math.floor(a.x / T), Math.floor((a.y - 1) / T))) {          // nadando: só o dorso acima da água + marola
      const keep = Math.round(ch * 0.55); ctx.drawImage(img, fi * cw, 0, cw, keep, gx - cw / 2, top + 3, cw, keep);
      ctx.strokeStyle = 'rgba(220,240,255,0.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(gx, top + keep + 2, cw * 0.38, 2.5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; return; }
    if (a.alpha < 1) ctx.globalAlpha = a.alpha;
    ctx.drawImage(img, fi * cw, 0, cw, ch, gx - cw / 2, top, cw, ch);
    ctx.globalAlpha = 1;
  }
}
