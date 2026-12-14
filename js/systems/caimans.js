// V9: predador de margens, sempre visível na superfície; bote curto com aviso.
import {capybaraWater,capybaraLand} from './capybaras.js';
import {lineOfSight} from '../engine/perception.js';
import {canHunt,consumePrey} from './predation.js';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const caimanWater=capybaraWater;
export function caimanLand(f,x,y){
 const w=f.world,i=Math.floor((y-1)/32)*w.W+Math.floor(x/32);
 return capybaraLand(f,x,y)&&f.fields.dCapy[i]<=3;
}
export const caimanTerrain=(f,x,y)=>caimanLand(f,x,y)||caimanWater(f,x,y);
export const caimanPrey=(a,q)=>!!q&&q.life?.stage!=='larva'&&(a.young?['calango','cururu'].includes(q.species):
 ['calango','cururu','teiu','sarue','garca','sanhaco'].includes(q.species)||['capivara','lontra','martim_pescador','biguatinga'].includes(q.species)&&q.young);
const ready=(f,a,q)=>caimanPrey(a,q)&&!q.companion&&!q.sheltered&&!q._predated&&!q._blockedSpawn&&!(q._boaHeldUntil>f._t)&&!['fly','circle','dive'].includes(q.state)&&(q.alt||0)<=2&&(q.lift||0)<=2&&f.present(q);
const clear=(f,a,q)=>lineOfSight(f.collision,a.x,a.y-2,q.x,q.y-2);
const pose=(a,state,anim,goal)=>{a.state=state;a.anim=anim;a.mind.goal=goal;a.resting=state==='rest';};
function pick(f,a,wet,threat=null){
 const home={x:a.homeX,y:a.homeY},tx=Math.floor(a.x/32),ty=Math.floor((a.y-1)/32),pts=[];
 for(let y=ty-6;y<=ty+6;y++)for(let x=tx-6;x<=tx+6;x++){
  const q={x:x*32+16,y:y*32+22},d=dist(a,q);
  if(d<25||dist(home,q)>a.def.home||!(wet?caimanWater(f,q.x,q.y):caimanLand(f,q.x,q.y)))continue;
  pts.push({q,score:d+a.rng()*32-(threat?dist(q,threat)*1.8:0)});
 }
 pts.sort((p,q)=>p.score-q.score);
 return pts.slice(0,32).find(({q})=>!f.physics||f.physics.free(a,q.x,q.y,...a.def.foot,(x,y)=>f.traversable(a,x,y),true,r=>r.owner!=='water'))?.q;
}
export function caimanStep(f,a,dt,px,py){
 const c=a._caiman||={phase:'patrol',t:0,cd:0,scan:0,stuck:0},human=f._player||{x:px,y:py},
 home={x:a.homeX,y:a.homeY},wet=caimanWater(f,a.x,a.y),pd=dist(a,human),now=f.minutes||0;
 const safe=f.playerSafeFromCaiman||human.aboard;
 c.t-=dt;c.cd=Math.max(0,c.cd-dt);c.scan-=dt;
 const reset=()=>{c.phase='patrol';c.target=null;c.prey=null;c.t=0;c.stuck=0;a._nav=null;};
 const face=q=>{a._senseFace=[q.x-a.x,q.y-a.y];if(Math.abs(q.x-a.x)>1)a.facing=q.x>a.x?1:-1;};
 const move=(q,fast,goal)=>{pose(a,wet?'swim':fast?'run':'walk',wet?'swim':fast?'run':'walk',goal);const m=f.step(a,q.x,q.y,wet?a.def.swimSpeed*(fast?1:.45):fast?a.def.runSpeed:a.def.speed,dt);if(!['planning','waiting','yield'].includes(a._nav?.status))c.stuck=m>.01?0:c.stuck+dt;};
 if(wet)a.mind.needs.thirst=Math.max(0,a.mind.needs.thirst-dt*12);
 if(c.phase==='recover'&&c.t>0){pose(a,'idle','bite','routine');return;}
 if(c.phase==='warn'||c.phase==='lunge'){
  if(safe||pd>50||!clear(f,a,human)){reset();c.cd=3;return;}
  face(human);pose(a,'idle','alert','defend');
  if(c.phase==='lunge'&&pd>34&&c.t>0){if(!f.traversable?.(a,human.x,human.y)){reset();c.cd=3;return;}move(human,true,'defend');return;}
  if(c.t<=0||c.phase==='lunge'){if(pd<=34){f.events.push({kind:'caimanBite',a});c.phase='recover';c.t=.45;c.cd=10;pose(a,'idle','bite','defend');}else if(c.phase==='warn'&&pd<=47){c.phase='lunge';c.t=.45;}else{reset();c.cd=3;}}
  return;
 }
 if(!a.young&&!safe&&c.cd<=0&&pd<=(wet?47:30)&&clear(f,a,human)){
  c.prey=null;c.target=null;c.phase='warn';c.t=.85;face(human);pose(a,'idle','alert','defend');f.events.push({kind:'caimanWarn',a});return;
 }
 if(a.fleeT>0||a.young&&!safe&&pd<85&&clear(f,a,human)){
  a.fleeT=Math.max(0,(a.fleeT||0)-dt);
  if(c.phase!=='retreat'){reset();c.phase='retreat';c.t=4;c.target=pick(f,a,true,human)||pick(f,a,false,human);}
 }
 if(c.phase==='retreat'){
  if(!c.target||c.t<=0||dist(a,c.target)<4||c.stuck>1.5){reset();pose(a,wet?'swim':'idle',wet?'swim':'idle','routine');}
  else move(c.target,true,'flee');return;
 }
 if(c.phase==='hunt'||c.phase==='strike'){
  const q=c.prey;
  if(!ready(f,a,q)||dist(a,q)>115||dist(home,q)>a.def.home||!clear(f,a,q)||!canHunt(a,now)||c.stuck>1.5){reset();return;}
  const r=dist(a,q);face(q);
  if(r<=30){
   if(c.phase!=='strike'){c.phase='strike';c.t=.65;pose(a,'idle','alert','hunt');return;}
   if(c.t<=0){consumePrey(f,a,q,now);reset();c.phase='recover';c.t=.5;pose(a,'idle','bite','hunt');}
   return;
  }
  if(c.t<=0||c.phase==='strike'){reset();return;}
  move(q,true,'hunt');return;
 }
 if(c.scan<=0){
  c.scan=.65+(a.id%4)*.06;
  if(canHunt(a,now)&&a.mind.needs.hunger>=48){
   const q=f.animals.filter(q=>ready(f,a,q)&&dist(home,q)<=a.def.home&&dist(a,q)<(wet?105:68)&&clear(f,a,q)).sort((p,q)=>dist(a,p)-dist(a,q))[0];
   if(q){reset();c.prey=q;c.phase='hunt';c.t=5;return;}
  }
 }
 if(c.target&&c.t>0&&c.stuck<1.5&&dist(a,c.target)>4){move(c.target,false,'routine');return;}
 if(c.phase==='ambush'&&c.t>0){pose(a,'idle','swim','hunt');return;}
 if(c.phase==='bask'&&c.t>0){pose(a,'rest','rest','rest');return;}
 reset();
 if(wet&&a.rng()<.72){c.phase='ambush';c.t=6+a.rng()*10;pose(a,'idle','swim','hunt');return;}
 if(!wet&&a.rng()<.48){c.phase='bask';c.t=5+a.rng()*12;pose(a,'rest','rest','rest');return;}
 c.target=pick(f,a,!wet)||pick(f,a,wet);c.t=16;
 if(!c.target){c.phase=wet?'ambush':'bask';c.t=3;pose(a,wet?'idle':'rest',wet?'swim':'rest','routine');}
}
