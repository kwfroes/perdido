// V9: vida semiaquática de grupo. Nenhum novo campo persistido; o habitat,
// rebanho e lugar de origem são derivados da mesma semente.
import {FRESH} from '../world/freshwater.js';
import {TILE as T,TERRAIN as TR,WATER_KIND as WK} from '../world/constants.js';
import {animalSenses,perceive} from '../engine/perception.js';
import {avoidTarget,targetBlocked} from './agentMind.js';
const keep=r=>r.owner!=='water';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const index=(w,x,y)=>{const tx=Math.floor(x/T),ty=Math.floor((y-1)/T);return tx>=1&&ty>=1&&tx<w.W-1&&ty<w.H-1?ty*w.W+tx:-1;};
export function capybaraWater(f,x,y){
 const w=f.world,i=index(w,x,y),h=w.freshwater?.[i]||0;
 return i>=0&&w.terrain[i]===TR.WATER&&[WK.LAKE,WK.RIVER,WK.FORD].includes(w.waterKind[i])&&!w.brackish?.[i]&&
 !!(h&(FRESH.SHALLOW|FRESH.DEEP))&&!(h&(FRESH.COLD|FRESH.RAPID))&&f.fields.dLand[i]<=4;
}
export function capybaraLand(f,x,y){
 const w=f.world,i=index(w,x,y);
 return i>=0&&w.terrain[i]!==TR.WATER&&f.fields.dCapy?.[i]<=7&&!w.mangrove?.[i]&&!f.tide?.potential(i)&&!(w.freshwater?.[i]&FRESH.COLD);
}
export const capybaraTerrain=(f,x,y)=>capybaraLand(f,x,y)||capybaraWater(f,x,y);
const key=q=>'capivara:'+Math.floor(q.x/T)+','+Math.floor((q.y-1)/T);
function pick(f,a,kind,threat,peers){
 const w=f.world,tx=Math.floor(a.x/T),ty=Math.floor((a.y-1)/T),home={x:a.homeX,y:a.homeY},candidates=[];
 const center=peers.length?{x:peers.reduce((n,p)=>n+p.x,0)/peers.length,y:peers.reduce((n,p)=>n+p.y,0)/peers.length}:home;
 const wet=kind==='flee'||kind==='swim';
 for(let y=Math.max(1,ty-8);y<=Math.min(w.H-2,ty+8);y++)for(let x=Math.max(1,tx-8);x<=Math.min(w.W-2,tx+8);x++){
  const q={x:x*T+16,y:y*T+22},i=y*w.W+x,h=w.freshwater[i],d=distance(a,q);
  if(d<24||distance(home,q)>a.def.home+75||targetBlocked(a.mind,key(q),f.minutes||0))continue;
  if(wet?!capybaraWater(f,q.x,q.y):!capybaraLand(f,q.x,q.y))continue;
  if(kind==='drink'&&!(h&FRESH.BANK)||kind==='eat'&&(!(h&FRESH.VEGETATED)||!(h&FRESH.BANK)||(f.foodCooldown?.get(key(q))||0)>(f.minutes||0)))continue;
  let score=d+distance(center,q)*.25+a.rng()*22;
  if(wet)score-=f.fields.dLand[i]*18;
  if(threat)score-=distance(q,threat)*1.35;
  if(kind==='land')score+=distance(home,q)*.15;
  candidates.push({q,score});
 }
 candidates.sort((p,q)=>p.score-q.score);
 const valid=(x,y)=>f.traversable(a,x,y);
 const safe=candidates.slice(0,48).filter(({q})=>!f.physics||f.physics.free(a,q.x,q.y,...a.def.foot,valid,true,keep));
 if(kind==='flee'&&f.nav){const direct=safe.slice(0,12).find(({q})=>f.nav.segment(a,a,q,...a.def.foot,valid,keep));if(direct)return direct.q;}
 return safe[0]?.q||null;
}
function reset(a){a._capyPlan=null;a._nav=null;a._avoid=null;}
export function capybaraStep(f,a,dt,px,py){
 const n=a.mind.needs,wet=capybaraWater(f,a.x,a.y),now=f.minutes||0;
 const c=a._capy ||= {sense:0,alarm:0,wait:0,wetTime:0,peers:[]};
 c.sense-=dt;c.alarm=Math.max(0,c.alarm-dt);c.wait=Math.max(0,c.wait-dt);c.wetTime=wet?c.wetTime+dt:0;if(c.alarm<=0)c.waterThreat=false;
 if(a.fleeT>0){a.fleeT=Math.max(0,a.fleeT-dt);c.threat=a.lastThreat||{x:px,y:py};if(c.alarm<=0){c.wait=0;const e=f.sounds?.emit(a,'herd_alarm',a.x,a.y,150,1.2);if(e){e.threat={...c.threat};e.waterThreat=c.waterThreat;}}c.alarm=Math.max(c.alarm,4);}
 if(c.sense<=0){
  c.sense=.28+(a.id%5)*.04;
  const player=f._player||{x:px,y:py},profile=animalSenses(a),env={dark:f.night,rain:f.rain,lit:f.playerLit};
  let seen=perceive(f.collision,a,player,profile,env);
  const bodies=f.physics?.query({x:a.x-145,y:a.y-145,w:290,h:290})||[];
  c.peers=[];
  for(const b of bodies){const q=b.agent;if(q===a||q._predated||q._blockedSpawn)continue;
   if(q.species==='capivara'&&q.herd===a.herd)c.peers.push(q);
   if(q.species==='onca'||q.species==='sucuarana'||['jacare','sucuri'].includes(q.species)&&!q.young){const p=perceive(f.collision,a,q,profile,env);if(p&&(!seen||p.distance<seen.distance))seen={...p,waterThreat:['jacare','sucuri'].includes(q.species)};}
  }
  const heard=f.sounds?.hear(f.collision,a,profile,{rain:f.rain,after:c.heard||0,filter:e=>e.source===player||e.source?.species==='onca'||e.source?.species==='sucuarana'||e.kind==='herd_alarm'&&e.source?.species==='capivara'&&e.source.herd===a.herd});
  if(heard)c.heard=heard.event;
  const alarm=seen||(heard&&heard.strength>.15?heard:null);
  if(alarm){
   const was=c.alarm>0;c.alarm=5;c.threat=alarm.threat||{x:alarm.x,y:alarm.y};
   if(alarm.waterThreat)c.waterThreat=true;
   if(!was)c.wait=0;
   if(!was&&alarm.kind!=='herd_alarm'){const e=f.sounds?.emit(a,'herd_alarm',a.x,a.y,150,1.2);if(e){e.threat={...c.threat};e.waterThreat=c.waterThreat;}}
  }
 }
 let plan=a._capyPlan;
 const scared=c.alarm>0;
 const adults=a.young?c.peers.filter(q=>!q.young&&!q._predated):[];
 const parent=adults.find(q=>q.id===a.life?.parentId)||adults.sort((p,q)=>distance(a,p)-distance(a,q))[0];
 // Filhotes acompanham o adulto sem colar nem ignorar a fuga e as necessidades.
 if(parent&&!scared&&n.hunger<65&&n.thirst<65&&n.fatigue<75&&distance(a,parent)>55){
   if(plan?.kind!=='follow'||distance(plan.target,parent)>36){
     const d=distance(a,parent)||1,target={x:parent.x+(a.x-parent.x)/d*27,y:parent.y+(a.y-parent.y)/d*27};
     if(f.traversable(a,target.x,target.y)){reset(a);a._capyPlan=plan={kind:'follow',target,elapsed:0,stuck:0,feed:0};c.wait=0;}
   }
 }else if(plan?.kind==='follow'){reset(a);plan=null;}
 if(plan&&(!f.traversable(a,plan.target.x,plan.target.y)||(scared&&(!['flee','escapeLand'].includes(plan.kind)||c.waterThreat&&plan.kind==='flee'))||(!scared&&['flee','escapeLand'].includes(plan.kind)))){reset(a);plan=null;}
 if(!plan&&c.wait<=0){
  const active=!f.night||n.hunger>65||n.thirst>65;
  let kind=scared?(c.waterThreat?'escapeLand':'flee'):wet?(c.wetTime>9||n.fatigue>65?'land':'swim'):!active||n.fatigue>75?'rest':n.thirst>45?'drink':n.hunger>42?'eat':a.rng()<.18?'swim':'roam';
  if(kind==='rest'){a.state='rest';a.anim='rest';a.resting=true;a.mind.goal='rest';return;}
  let target=pick(f,a,kind,scared?c.threat:null,c.peers);
  if(!target&&kind==='flee'){kind='escapeLand';target=pick(f,a,kind,c.threat,c.peers);}
  if(!target&&kind==='eat'){kind='roam';target=pick(f,a,kind,null,c.peers);}
  if(target){a._capyPlan=plan={kind,target,elapsed:0,stuck:0,feed:0};a._nav=null;a._avoid=null;}
  else c.wait=.7;
 }
 if(plan){
  const {kind,target}=plan;
  a.mind.goal=scared?'flee':kind==='eat'?'forage':kind==='drink'?'drink':kind==='land'?'rest':'routine';
  a.mind.reason=scared?(c.waterThreat?'fuga de predador aquático para terra':'fuga em grupo rumo à água doce'):kind==='eat'?'pastejo na margem':kind==='drink'?'beber água doce':kind==='swim'?'banho e exploração':kind==='follow'?'acompanha um adulto':'coesão do grupo';
  if(distance(a,target)<3){
   if(kind==='eat'||kind==='drink'){
    if(kind==='eat'&&(f.foodCooldown?.get(key(target))||0)>now){reset(a);c.wait=.3;return;}
    a.state=kind==='eat'?'eat':'drink';a.anim='eat';plan.feed+=dt;
    if(plan.feed<2)return;
    if(kind==='eat'){n.hunger=Math.max(0,n.hunger-35);(f.foodCooldown ||= new Map()).set(key(target),now+80);}
    else n.thirst=Math.max(0,n.thirst-42);
   }else if(kind==='flee'&&wet){a.state='swim';a.anim='swim';if(scared)return;}
   reset(a);c.wait=.35+a.rng()*1.2;
  }else{
   a.state=wet?'swim':scared?'run':'walk';a.anim=a.state;
   // 'run' usa o navegador normal (evita paredes, árvores e outros animais);
   // velocidade de nado e corrida distintas, sem teletransporte.
   const m=f.step(a,target.x,target.y,wet?a.def.swimSpeed:scared?a.def.runSpeed:a.def.speed,dt);
   plan.elapsed+=dt;if(!['planning','yield','waiting'].includes(a._nav?.status))plan.stuck=m>.01?0:plan.stuck+dt;
   if(plan.stuck>1.8||plan.elapsed>18){avoidTarget(a.mind,key(target),now,15);reset(a);c.wait=.25;}
   if(capybaraWater(f,a.x,a.y)){a.state='swim';a.anim='swim';}else if(wet){a.state=scared?'run':'walk';a.anim=a.state;}
   return;
  }
 }
 a.state=wet?'swim':'idle';a.anim=wet?'swim':'look';
}
