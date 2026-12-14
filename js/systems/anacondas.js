// Sucuri: população própria de V9, emboscada em água doce e constrição de fauna.
// Jogador recebe apenas defesa sinalizada; nunca é imobilizado.
import {caimanWater,caimanLand,caimanTerrain} from './caimans.js';
import {lineOfSight} from '../engine/perception.js';
import {canHunt,consumePrey} from './predation.js';
import {cardinalSerpentDirection,trackSerpentMotion,serpentPhase} from './serpentMotion.js';
export const anacondaWater=caimanWater,anacondaLand=caimanLand,anacondaTerrain=caimanTerrain;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clear=(f,a,b)=>lineOfSight(f.collision,a.x,a.y-2,b.x,b.y-2);
export const anacondaPrey=(a,q)=>!!q&&q.life?.stage!=='larva'&&(a.young?['calango','cururu'].includes(q.species):
 ['calango','cururu','teiu','sarue','sanhaco','garca'].includes(q.species)||['capivara','lontra','martim_pescador','biguatinga'].includes(q.species)&&q.young);
const ready=(f,a,q)=>anacondaPrey(a,q)&&!q.companion&&!q.sheltered&&!q._predated&&!q._blockedSpawn&&q.hp!==0&&
 (!(q._boaHeldUntil>(f._t||0))||q._boaHeldBy===a.id)&&!['fly','circle','den','dive'].includes(q.state)&&(q.alt||0)<=2&&(q.lift||0)<=2&&f.present(q);
function release(a,c){if(c.prey?._boaHeldBy===a.id){delete c.prey._boaHeldBy;delete c.prey._boaHeldUntil;}c.prey=null;}
const pose=(a,state,anim,goal)=>{a.state=state;a.anim=anim;a.mind.goal=goal;a.resting=state==='rest';};
function reset(a,c){release(a,c);c.phase='wait';c.t=3+a.rng()*6;c.target=null;c.stuck=0;a._nav=null;}
function pick(f,a,wet,threat){
 const home={x:a.homeX,y:a.homeY},tx=Math.floor(a.x/32),ty=Math.floor((a.y-1)/32),pts=[];
 for(let y=ty-5;y<=ty+5;y++)for(let x=tx-5;x<=tx+5;x++){
  const q={x:x*32+16,y:y*32+22},d=distance(a,q);
  if(d<22||distance(home,q)>a.def.home||!(wet?anacondaWater(f,q.x,q.y):anacondaLand(f,q.x,q.y)))continue;
  pts.push({q,score:d+a.rng()*20-(threat?distance(q,threat)*2:0)});
 }
 pts.sort((a,b)=>a.score-b.score);
 return pts.slice(0,24).find(({q})=>!f.physics||f.physics.free(a,q.x,q.y,...a.def.foot,(x,y)=>f.traversable(a,x,y),true,r=>r.owner!=='water'))?.q;
}
export function anacondaStep(f,a,dt,px,py){
 const c=a._anaconda||={phase:'wait',t:2+a.rng()*5,cd:0,scan:0,stuck:0},p=f._player||{x:px,y:py},
  home={x:a.homeX,y:a.homeY},wet=anacondaWater(f,a.x,a.y),pd=distance(a,p),now=f.minutes||0,safe=f.playerSafeFromCaiman||p.aboard;
 c.t-=dt;c.scan-=dt;c.cd=Math.max(0,c.cd-dt);
 const face=q=>{a._senseFace=[q.x-a.x,q.y-a.y];if(Math.abs(q.x-a.x)>1)a.facing=q.x>a.x?1:-1;};
 const move=(q,fast,goal)=>{pose(a,wet?'swim':fast?'run':'walk',wet?'swim':fast?'run':'walk',goal);
  const m=f.step(a,q.x,q.y,wet?a.def.swimSpeed*(fast?1:.55):fast?a.def.runSpeed:a.def.speed,dt);
  if(!['planning','waiting','yield'].includes(a._nav?.status))c.stuck=m>.01?0:c.stuck+dt;};
 if(wet)a.mind.needs.thirst=Math.max(0,a.mind.needs.thirst-dt*12);
 if(c.phase==='defend'){
  if(safe||pd>38||!clear(f,a,p)||a.fleeT>0){reset(a,c);return;}
  face(p);pose(a,'idle','alert','defend');
  if(c.t<=0){if(pd<=25)f.events.push({kind:'anacondaBite',a});reset(a,c);c.cd=9;c.phase='retreat';c.t=3;c.target=pick(f,a,true,p)||pick(f,a,false,p);}
  return;
 }
 if(a.fleeT>0||!safe&&pd<(a.young?65:35)&&clear(f,a,p)){
  if(!a.young&&!safe&&pd<=24&&c.cd<=0&&!(a.fleeT>0)&&clear(f,a,p)){
   reset(a,c);c.phase='defend';c.t=.9;face(p);pose(a,'idle','alert','defend');f.events.push({kind:'anacondaWarn',a});return;
  }
  if(c.phase!=='retreat'){reset(a,c);c.phase='retreat';c.t=4;c.target=pick(f,a,true,p)||pick(f,a,false,p);}
 }
 if(a.fleeT>0)a.fleeT=Math.max(0,a.fleeT-dt);
 if(c.phase==='retreat'){
  if(!c.target||c.t<=0||distance(a,c.target)<4||c.stuck>1.5){reset(a,c);pose(a,'idle','idle','routine');}else move(c.target,true,'flee');return;
 }
 if(!canHunt(a,now)){release(a,c);c.phase='wait';pose(a,'rest','digest','rest');return;}
 if(['stalk','windup','constrict'].includes(c.phase)){
  const q=c.prey;
  if(!ready(f,a,q)||distance(a,q)>85||distance(home,q)>a.def.home||!clear(f,a,q)||c.stuck>1.3){reset(a,c);return;}
  const d=distance(a,q);face(q);
  if(c.phase==='constrict'){
   if(d>27){reset(a,c);return;}
   q._boaHeldBy=a.id;q._boaHeldUntil=(f._t||0)+.25;pose(a,'idle','constrict','hunt');
   if(c.t<=0){consumePrey(f,a,q,now);reset(a,c);pose(a,'rest','digest','rest');}
   return;
  }
  if(c.phase==='windup'){
   pose(a,'idle','alert','hunt');
   if(c.t<=0){if(d>25){reset(a,c);return;}c.phase='constrict';c.t=2.4;q._boaHeldBy=a.id;q._boaHeldUntil=(f._t||0)+.25;pose(a,'idle','constrict','hunt');}
   return;
  }
  if(d<=22){c.phase='windup';c.t=.45;pose(a,'idle','alert','hunt');return;}
  if(c.t<=0||!f.traversable(a,q.x,q.y)){reset(a,c);return;}move(q,true,'hunt');return;
 }
 if(c.scan<=0){
  c.scan=.6+(a.id%5)*.07;
  if(a.mind.needs.hunger>=45){
   const q=f.animals.filter(q=>ready(f,a,q)&&distance(a,q)<(wet?75:45)&&distance(home,q)<=a.def.home&&f.traversable(a,q.x,q.y)&&clear(f,a,q)).sort((p,q)=>distance(a,p)-distance(a,q))[0];
   if(q){reset(a,c);c.prey=q;c.phase='stalk';c.t=4;return;}
  }
 }
 if(c.phase==='roam'&&c.target&&c.t>0&&c.stuck<1.5&&distance(a,c.target)>4){move(c.target,false,'routine');return;}
 if(c.phase==='wait'&&c.t>0){pose(a,'idle','idle','hunt');return;}
 reset(a,c);
 c.target=pick(f,a,!wet)||pick(f,a,wet);if(c.target){c.phase='roam';c.t=14;move(c.target,false,'routine');}else pose(a,'idle','idle','routine');
}
// Quatro direções, com norte e sul pintados; deslocamento real e histerese.
const ANACONDA_MOTION={dirKey:'_anacondaDir',distanceKey:'_anacondaDistance',stepDist:5,swims:true};
export function anacondaDirection(a,dx,dy){
 return cardinalSerpentDirection(dx,dy,a._anacondaDir||'right');
}
export function trackAnaconda(a,ox,oy){
 trackSerpentMotion(a,ox,oy,ANACONDA_MOTION);
}
export function drawAnaconda(ctx,a,assets,wet){
 const img=assets.animals[a.sheet],w=a.cell[0],h=a.cell[1],move=['walk','run','swim'].includes(a.anim);
 const dir=a._anacondaDir||(a.facing<0?'left':'right'),front=dir==='down'?8:dir==='up'?4:0;
 const i=move?front+serpentPhase(a._anacondaDistance,ANACONDA_MOTION.stepDist):({idle:12,alert:13,constrict:14,digest:15}[a.anim]??12);
 const flip=move?dir==='left':a.facing<0,x=Math.round(a.x),y=Math.round(a.y);
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=a.alpha??1;
 if(wet){ctx.strokeStyle='rgba(192,225,220,.24)';ctx.beginPath();ctx.ellipse(x,y,w*.24,3,0,0,Math.PI*2);ctx.stroke();}
 ctx.translate(x,y);if(flip)ctx.scale(-1,1);
 ctx.drawImage(img,i*w,0,w,h,-w/2,-Math.round(h*.62),w,h);ctx.restore();return true;
}
