import {consumePrey,canHunt} from './predation.js';
// Predadores solitários: busca local, ataque curto com aviso, repouso e território.
// Não caçam pessoas nem companheiros; humanos só causam defesa/fuga.
import {animalSenses,perceive,lineOfSight} from '../engine/perception.js';
import {OBJECT_DEFS} from '../data/objects.js';
export const isBigCat=a=>a?.def?.behavior==='bigcat';
export const bigCatPrey=(hunter,q)=>!!q&&(
  hunter.species==='onca'?['sarue','teiu','tatu_bola','jabuti','veado_campeiro','capivara'].includes(q.species):
  ['sarue','teiu','tatu_bola','calango','veado_campeiro'].includes(q.species));
export const melanismChance=biome=>({CAATINGA:.407,CERRADO:.17,PANTANAL:0,FOREST:.146,MEADOW:.146,CLEARING:.146})[biome]??.146;
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clear=(f,a,b)=>lineOfSight(f.collision,a.x,a.y-2,b.x,b.y-2);
const face=(a,q)=>{a._senseFace=[q.x-a.x,q.y-a.y];};
const pose=(a,state,anim,goal)=>{a.state=state;a.anim=anim;a.mind.goal=goal;a.resting=state==='rest';};
const ready=(f,a,q)=>bigCatPrey(a,q)&&!q.companion&&!q.sheltered&&!q._predated&&!q._blockedSpawn&&!(q._boaHeldUntil>f._t)&&(q.alt??0)<=2&&(q.lift??0)<=2&&f.present(q);
export function catVisibility(a,night=false){
  const stealth=a._cat?.phase==='stalk'||a._cat?.phase==='ambush'||a._cat?.phase==='rest'&&a._cat?.covered;
  return stealth?(a.variant==='melanistic'&&night?.38:.58):1;
}
function reset(a,c){c.phase='patrol';c.t=0;c.target=null;c.prey=null;c.stuck=0;c.scan=.7;}
function cover(f,a){
  const objects=f.resourceIndex?.near(a.x-150,a.y-150,a.x+150,a.y+150,[])||[];
  let best=null,bd=Infinity;
  for(const o of objects.filter(o=>!o.hidden&&/^(tree_|bush_|rock_|pitanga_bush)/.test(o.type)&&!/(stump|dead|seedling|sapling)/.test(o.type)).sort((p,q)=>d(a,p)-d(a,q)).slice(0,8)){
    const r=Math.max(22,(OBJECT_DEFS[o.type]?.collider?.w||16)/2+a.def.foot[0]/2+5);
    for(let i=0;i<8;i++){const ang=i*Math.PI/4,q={x:o.x+Math.cos(ang)*r,y:o.y+Math.sin(ang)*r};
      if(d(q,{x:a.homeX,y:a.homeY})>a.def.home||!f.traversable(a,q.x,q.y)||!f.physics?.free(a,q.x,q.y,...a.def.foot,null,true))continue;
      if(d(a,q)<bd){best=q;bd=d(a,q);}
    }
  }return best;
}
function move(f,a,c,q,speed,dt,state='walk',goal='routine'){
  pose(a,state,state==='flee'||state==='hunt'?'run':'walk',goal);
  if(f.freshAt?.(Math.floor(a.x/32),Math.floor((a.y-1)/32))){a.anim='swim';speed*=.58;}
  const m=f.step(a,q.x,q.y,speed,dt);
  c.stuck=m>.02?0:(c.stuck||0)+dt;
  return m;
}
export function bigCatStep(f,a,dt,px,py){
  const c=a._cat||={phase:'patrol',t:0,scan:0,cd:0,stuck:0};
  const now=f.minutes||0, human=f._player||{x:px,y:py}, pd=d(a,human), home={x:a.homeX,y:a.homeY};
  const env={dark:f.night,rain:f.rain}, senses=animalSenses(a);
  const safe=f.playerSafe||human.swimming;
  c.t-=dt;c.scan-=dt;c.cd=Math.max(0,c.cd-dt);
  const seen=!safe&&pd<110&&perceive(f.collision,a,human,senses,{...env,lit:f.playerLit});
  const heard=!safe&&f.sounds?.hear(f.collision,a,senses,{rain:f.rain,filter:e=>e.source===human});
  let npc=null;
  c.npcScan=(c.npcScan||0)-dt;
  if(c.npcScan<=0&&f.physics?.query){
    c.npcScan=.4;
    for(const body of f.physics.query({x:a.x-95,y:a.y-95,w:190,h:190})){
      const n=body.agent;if(body.kind!=='npc'||n.hidden||n.departed||n._blockedSpawn)continue;
      if(perceive(f.collision,a,n,senses,env)&&(!npc||d(a,n)<d(a,npc)))npc=n;
    }
    c.npc=npc?{x:npc.x,y:npc.y}:null;
  }
  if(c.phase==='defend'){
    if(safe||pd>39||!clear(f,a,human)){reset(a,c);return;}
    face(a,human);pose(a,'idle','alert','flee');
    if(c.t<=0){if(pd<=32)f.events.push({kind:'catStrike',a});a.anim='strike';c.cd=14;c.phase='retreat';c.t=3;c.threat={x:human.x,y:human.y};}
    return;
  }
  if(!safe&&pd<=25&&clear(f,a,human)&&c.cd<=0){
    c.phase='defend';c.t=.9;c.prey=null;face(a,human);pose(a,'idle','alert','flee');f.events.push({kind:'catWarn',a});return;
  }
  const threat=seen&&pd<92?human:heard&&heard.distance<92?heard:c.npc&&d(a,c.npc)<90?c.npc:null;
  if(threat||c.phase==='retreat'){
    if(threat){c.threat={x:threat.x,y:threat.y};c.t=2.6;}
    if(c.phase!=='retreat'){c.prey=null;c.phase='retreat';c.stuck=0;a._escape=null;}
    if(c.t<=0||!c.threat||c.stuck>1.2){reset(a,c);return;}
    pose(a,'flee','run','flee');
    const dist=d(a,c.threat)||1;
    const q={x:a.x+(a.x-c.threat.x)/dist*95,y:a.y+(a.y-c.threat.y)/dist*95};
    if(f.escapeStep){const m=f.escapeStep(a,c.threat,a.def.runSpeed*.78,dt);c.stuck=m>.02?0:(c.stuck||0)+dt;}else move(f,a,c,q,a.def.runSpeed*.78,dt,'flee','flee');return;
  }
  if(d(a,home)>a.def.home*1.15){c.prey=null;c.phase='patrol';c.target=home;c.t=10;move(f,a,c,home,a.def.speed,dt);return;}
  const p=c.prey;
  if(['stalk','hunt','strike'].includes(c.phase)){
    if(!ready(f,a,p)||(c.t<=0&&c.phase!=='strike')||d(a,p)>130||d(p,home)>a.def.home||!clear(f,a,p)||c.stuck>1.4){reset(a,c);return;}
    face(a,p);const range=d(a,p);
    if(range<=30){
      // Revalidação no instante do bote; sem captura através de obstáculo.
      if(c.phase!=='strike'){c.phase='strike';c.t=.55;pose(a,'idle','strike','hunt');return;}
      if(c.t<=0){consumePrey(f,a,p,now);c.prey=null;c.phase='rest';c.t=12+a.rng()*15;pose(a,'rest','rest','rest');}
      return;
    }
    if(c.phase==='strike'){reset(a,c);return;}
    if(c.phase==='stalk'&&range<58){c.phase='hunt';c.t=3;c.stuck=0;}
    move(f,a,c,p,c.phase==='hunt'?a.def.runSpeed:a.def.speed*.65,dt,c.phase==='hunt'?'hunt':'walk','hunt');return;
  }
  if(c.scan<=0){
    c.scan=.55;let best=null,bd=125;
    if(canHunt(a,now)&&a.mind.needs.hunger>=48)for(const q of f.animals){
      if(!ready(f,a,q)||d(a,q)>=bd||d(q,home)>a.def.home)continue;
      if(perceive(f.collision,a,q,senses,env)){best=q;bd=d(a,q);}
    }
    if(best){c.prey=best;c.phase='stalk';c.t=5;c.stuck=0;return;}
  }
  if(c.phase==='drink'){
    if(!c.target||c.t<=0||c.stuck>1.5){reset(a,c);c.waterRetry=now+30;return;}
    if(d(a,c.target)<5){pose(a,'idle','idle','drink');a.mind.needs.thirst=Math.max(0,a.mind.needs.thirst-dt*18);if(a.mind.needs.thirst<=15)reset(a,c);return;}
    move(f,a,c,c.target,a.def.speed,dt,'walk','drink');return;
  }
  if(a.mind.needs.thirst>=55&&now>=(c.waterRetry||0)&&f.physics?.free&&f.waterAt){
    const q=f.waterAt(a);if(q&&d(q,home)<=a.def.home){c.phase='drink';c.target=q;c.t=22;c.stuck=0;return;}c.waterRetry=now+30;
  }
  if(c.phase==='rest'&&c.t>0){pose(a,'rest','rest','rest');return;}
  if(c.target&&c.t>0&&d(a,c.target)>5&&c.stuck<1.5){move(f,a,c,c.target,a.def.speed,dt);return;}
  if(c.target&&c.phase==='cover'&&d(a,c.target)<=5){c.target=null;c.phase='rest';c.covered=true;c.t=9+a.rng()*14;pose(a,'rest','rest','rest');return;}
  c.target=null;c.stuck=0;
  if((a.mind.needs.hunger<38||a.mind.needs.fatigue>55||a.rng()<.3)&&!f.freshAt?.(Math.floor(a.x/32),Math.floor((a.y-1)/32))){
    const q=cover(f,a);if(q&&d(a,q)>7){c.target=q;c.phase='cover';c.t=12;return;}
    c.phase='rest';c.covered=!!q;c.t=6+a.rng()*9;pose(a,'rest','rest','rest');return;
  }
  c.phase='patrol';c.target=f.pickTarget(a,45,a.def.home,home.x,home.y);c.t=15;
  if(!c.target){c.phase='rest';c.t=3;pose(a,'rest','rest','rest');}
}

// Observação é uma ação consciente, nunca um encontro automático.
export function catObservationRange(g){
  if(g.cave||g.player.swimming||g.boat?.sailing)return 0;
  return g.clock?.isNight&&!g.fauna.playerLit?38:g.surveyRadius?.()===5?110:74;
}
export function canObserveCat(g,a){
  return isBigCat(a)&&g.fauna.animals.includes(a)&&g.fauna.present(a)&&!a._blockedSpawn&&!a.sheltered&&
    d(g.player,a)<=catObservationRange(g)&&catObservationRange(g)>0&&clear(g.fauna,g.player,a);
}
