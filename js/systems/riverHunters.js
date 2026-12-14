// 0.5.0g — predadores de água doce. Manchas de pesca renováveis
// compartilhadas entre fauna por chave de margem (inclusive a garça).
// A pesca do jogador mantém o sistema anterior até a revisão de estoques h4.
import {caimanLand,caimanWater,caimanTerrain} from './caimans.js';
import {lineOfSight,perceive,animalSenses} from '../engine/perception.js';
import {trackSerpentMotion,serpentPhase} from './serpentMotion.js';
export const RIVER_HUNTERS=['lontra','martim_pescador','biguatinga'];
export const isRiverHunter=a=>RIVER_HUNTERS.includes(a?.species);
export const riverLand=caimanLand,riverWater=caimanWater,riverTerrain=caimanTerrain;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const keep=r=>r.owner!=='water';
const key=q=>'shore:'+Math.floor(q.x/32)+','+Math.floor(q.y/32);
const fresh=(f,q)=>riverWater(f,q.x,q.y);
const validBank=(f,q)=>riverLand(f,q.x,q.y);
const homeOf=a=>({x:a.homeX,y:a.homeY});
const free=(f,a,q)=>!f.physics||f.physics.free(a,q.x,q.y,...a.def.foot,(x,y)=>riverTerrain(f,x,y),true,keep);
function pose(a,state,anim,goal){
 if(a.anim!==anim){a.anim=anim;a.animT=0;}
 a.state=state;a.mind.goal=goal;a.resting=state==='rest';
}
function bankCandidates(f,a,r=6){
 const w=f.world,tx=Math.floor(a.x/32),ty=Math.floor((a.y-1)/32),home=homeOf(a),p=[];
 for(let y=Math.max(1,ty-r);y<=Math.min(w.H-2,ty+r);y++)for(let x=Math.max(1,tx-r);x<=Math.min(w.W-2,tx+r);x++){
  const q={x:x*32+16,y:y*32+22};
  if(dist(q,home)<=a.def.home&&validBank(f,q))p.push(q);
 }
 return p;
}
function bank(f,a,threat){
 const q=bankCandidates(f,a,7).map(q=>({q,s:dist(a,q)-(threat?dist(q,threat)*2:0)})).sort((a,b)=>a.s-b.s);
 return q.slice(0,35).find(({q})=>free(f,a,q))?.q||null;
}
// As manchas exigem água doce real adjacente, sem salinidade/correntezas.
export function riverFishSpot(f,a){
 const now=f.minutes||0,opts=[];
 for(const q of bankCandidates(f,a)){
  const id=key(q);if((f.foodCooldown?.get(id)||0)>now)continue;
  for(const [dx,dy] of [[32,0],[-32,0],[0,32],[0,-32]]){
   const wet={x:q.x+dx,y:q.y+dy};
   if(!fresh(f,wet)||dist(wet,homeOf(a))>a.def.home||!lineOfSight(f.collision,q.x,q.y-2,wet.x,wet.y-2))continue;
   opts.push({bank:q,wet,id,score:dist(a,wet)+a.rng()*18});
  }
 }
 return opts.sort((p,q)=>p.score-q.score).slice(0,40).find(q=>free(f,a,q.bank)&&free(f,a,q.wet))||null;
}
export function takeRiverFish(f,a,spot){
 const now=f.minutes||0;
 if(!spot||!validBank(f,spot.bank)||!fresh(f,spot.wet)||dist(a,spot.wet)>18||dist(spot.bank,spot.wet)>33||!lineOfSight(f.collision,spot.bank.x,spot.bank.y-2,spot.wet.x,spot.wet.y-2)||spot.id!==key(spot.bank)||(f.foodCooldown?.get(spot.id)||0)>now)return false;
 (f.foodCooldown||=new Map()).set(spot.id,now+90);
 a.mind.needs.hunger=Math.max(0,a.mind.needs.hunger-(a.young?38:52));
 a.mind.needs.thirst=Math.max(0,a.mind.needs.thirst-15);
 return true;
}
function threatAt(f,a,px,py){
 const human=f._player||{x:px,y:py};
 let found=null,bd=a.def.fear;
 if(!f.playerSafe&&dist(a,human)<bd&&perceive(f.collision,a,human,{...animalSenses(a),vision:bd},{dark:f.night,rain:f.rain,lit:f.playerLit})){found=human;bd=dist(a,human);}
 // Evita predadores da margem; nenhum deles é atraído pelo jogador.
 for(const q of f.animals||[]){
  if(q===a||q.young||q._predated||q.sheltered||q._blockedSpawn||q.companion||!['jacare','sucuri','onca','sucuarana'].includes(q.species))continue;
  const d=dist(a,q);if(d>=bd||!lineOfSight(f.collision,a.x,a.y-2,q.x,q.y-2))continue;found=q;bd=d;
 }
 return found||a.fleeT>0&&a.lastThreat||null;
}
function move(f,a,q,dt,fast=false){
 const wet=fresh(f,a);
 pose(a,wet?'swim':fast?'flee':'walk',wet?'swim':fast?'run':'walk',fast?'flee':'forage');
 return f.step(a,q.x,q.y,wet?a.def.swimSpeed:fast?a.def.runSpeed:a.def.speed,dt);
}
const reset=c=>{c.phase='idle';c.spot=null;c.target=null;c.t=1;c.stuck=0;};
function fly(f,a,q,c,phase){
 c.phase=phase;c.target=q;c.stuck=0;f.startFlight(a,q,0);
}
function advanceFlight(f,a,dt,c){
 const v=a.flight;
 if(!v){reset(c);a.alt=0;pose(a,'idle','idle','routine');return;}
 v.t+=dt;const u=Math.min(1,v.t/v.T);
 a.x=v.x0+(v.x1-v.x0)*u;a.y=v.y0+(v.y1-v.y0)*u;a.lift=v.l0+(v.l1-v.l0)*u;a.alt=Math.sin(Math.PI*u)*(a.def.alt||30);
 if(u<1)return;
 a.alt=0;a.flight=null;
 if(c.phase==='toFish'){c.phase='fish';c.t=a.species==='martim_pescador'?.4:1;pose(a,'dive','dive','forage');}
 else if(c.phase==='return'){c.phase='eat';c.t=1.7;pose(a,'forage','eat','forage');}
 else{reset(c);pose(a,'idle','idle','routine');}
}
function arrive(f,a,c,q,dt,fast=false){
 if(dist(a,q)<=5){c.stuck=0;return true;}
 const moved=move(f,a,q,dt,fast);
 if(moved>.01)c.stuck=0;else if(!['planning','waiting','yield'].includes(a._nav?.status))c.stuck+=dt;
 return false;
}
export function riverHunterStep(f,a,dt,px,py){
 const bird=a.species!=='lontra',king=a.species==='martim_pescador',c=a._riverHunter||={phase:'idle',t:1,scan:0,stuck:0};
 c.t-=dt;c.scan-=dt;a.fleeT=Math.max(0,(a.fleeT||0)-dt);
 if(bird&&a.state==='fly'){advanceFlight(f,a,dt,c);return;}
 if(c.scan<=0){c.scan=.5+(a.id%5)*.05;c.threat=threatAt(f,a,px,py);}
 if(c.threat){
  a.mind.goal='flee';
  if(c.phase!=='escape'||!c.target||dist(a,c.target)<5||c.stuck>1){
   reset(c);c.phase='escape';c.target=bank(f,a,c.threat);c.t=10;
   if(bird&&c.target){fly(f,a,c.target,c,'escape');return;}
  }
  if(c.target)arrive(f,a,c,c.target,dt,true);else pose(a,'idle','alert','flee');
  return;
 }
 // Uma ave recarregada durante o mergulho volta à margem, sem ganhar peixe.
 if(c.phase==='idle'&&fresh(f,a)&&bird){const q=bank(f,a);if(q){fly(f,a,q,c,'escape');return;}}
 if(c.phase==='toFish'&&!bird){
  if(!c.spot||c.stuck>2||c.t<=0){reset(c);return;}
  if(arrive(f,a,c,c.spot.wet,dt)){c.phase='fish';c.t=1.3;pose(a,'dive','dive','forage');}return;
 }
 if(c.phase==='fish'){
  pose(a,'dive','dive','forage');
  if(c.t>0)return;
  const spot=c.spot,got=takeRiverFish(f,a,spot),q=spot?.bank||bank(f,a);
  if(!q){reset(c);return;}
  if(king){fly(f,a,q,c,got?'return':'escape');return;}
  c.phase=got?'return':'escape';c.target=q;c.t=12;c.stuck=0;return;
 }
 if(c.phase==='return'||c.phase==='escape'){
  if(!c.target||c.stuck>2||c.t<=0){reset(c);return;}
  if(arrive(f,a,c,c.target,dt)){
   if(c.phase==='return'){c.phase='eat';c.t=2;pose(a,'forage','eat','forage');}
   else reset(c);
  }return;
 }
 if(c.phase==='eat'){
  if(c.t>0){pose(a,'forage','eat','forage');return;}
  if(a.species==='biguatinga'){c.phase='dry';c.t=4;pose(a,'rest','dry','rest');return;}reset(c);
 }
 if(c.phase==='dry'){
  if(c.t>0){pose(a,'rest','dry','rest');return;}reset(c);
 }
 if(c.phase==='follow'){
  if(!c.target||c.t<=0||c.stuck>1||arrive(f,a,c,c.target,dt))reset(c);return;
 }
 if(fresh(f,a))a.mind.needs.thirst=Math.max(0,a.mind.needs.thirst-dt*8);
 if(bird&&f.night){pose(a,'rest','rest','rest');return;}
 // Filhotes acompanham o adulto mais próximo quando se distanciam, sem
 // teleporte e sem gerar alimento gratuito. Aves jovens usam voo curto.
 if(a.young&&c.t<=0){
  const peers=(f.animals||[]).filter(q=>q.species===a.species&&q.herd===a.herd&&!q.young&&!q._predated&&!q._blockedSpawn&&q.alt<=2&&dist(q,homeOf(a))<a.def.home).sort((p,q)=>dist(a,p)-dist(a,q));
  const parent=peers[0];
  if(parent&&dist(a,parent)>100){const candidates=bankCandidates(f,a,8).sort((p,q)=>dist(p,parent)-dist(q,parent));const q=candidates.slice(0,25).find(p=>dist(p,parent)<dist(a,parent)&&free(f,a,p));if(q){if(bird)fly(f,a,q,c,'escape');else{c.target=q;c.phase='follow';c.t=12;}return;}}
 }
 if(c.t<=0&&a.mind.needs.hunger>=47){
  const q=riverFishSpot(f,a);if(q){c.spot=q;c.t=16;c.stuck=0;if(bird){fly(f,a,q.wet,c,'toFish');}else{c.phase='toFish';}return;}
  c.t=3;
 }
 if(c.t<=0&&a.mind.needs.thirst>50){
  const near=bankCandidates(f,a,1).some(q=>dist(a,q)<24&&[[32,0],[-32,0],[0,32],[0,-32]].some(([dx,dy])=>fresh(f,{x:q.x+dx,y:q.y+dy})));
  if(near||fresh(f,a)){a.mind.needs.thirst=Math.max(0,a.mind.needs.thirst-dt*18);pose(a,'idle',bird?'idle':'drink','drink');return;}
 }
 if(c.t<=0){c.t=2+a.rng()*4;const opts=bankCandidates(f,a,5).filter(q=>dist(a,q)>32).map(q=>({q,s:dist(a,q)+a.rng()*120})).sort((p,q)=>p.s-q.s);const q=opts.slice(0,18).find(p=>free(f,a,p.q))?.q;if(q){if(bird)fly(f,a,q,c,'escape');else{c.phase='follow';c.target=q;c.t=6;}return;}}
 if(fresh(f,a)&&!king)pose(a,'swim','swim','routine');else pose(a,'idle','idle','routine');
}
const OTTER_MOTION={dirKey:'_otterDir',distanceKey:'_otterDistance',stepDist:5,swims:true};
export function trackOtter(a,ox,oy){trackSerpentMotion(a,ox,oy,OTTER_MOTION);}
export function drawRiverHunter(ctx,a,assets,wet){
 const [w,h]=a.cell,x=Math.round(a.x),y=Math.round(a.y),otter=a.species==='lontra',air=a.state==='fly';
 const d=a._otterDir||(a.facing<0?'left':'right'),moving=['walk','run','swim'].includes(a.anim);
 let i=a.frameIndex(),flip=a.facing<0;
 if(otter){
  const offset=d==='up'?4:d==='down'?8:wet?12:0;
  if(moving){i=offset+serpentPhase(a._otterDistance,5);flip=d==='left';}
  else if(a.anim==='dive'){i=13;flip=d==='left';}
  else if(wet){i=offset;flip=d==='left';}
 }
 const image=assets.animals[a.sheet];
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=a.alpha??1;
 if(wet&&!air){
  ctx.strokeStyle='rgba(220,240,255,.35)';ctx.beginPath();ctx.ellipse(x,y,w*.28,2,0,0,Math.PI*2);ctx.stroke();
  if(a.anim==='dive')ctx.globalAlpha=.45;
 }else{
  ctx.fillStyle='rgba(0,0,0,.15)';ctx.beginPath();ctx.ellipse(x,y,w*.21,2,0,0,Math.PI*2);ctx.fill();
 }
 ctx.translate(x,y-Math.round(a.alt+a.lift));if(flip)ctx.scale(-1,1);
 // Folhas de terra apoiadas pelo pé; nado lateral possui pose própria.
 const submerged=wet&&!air,cut=submerged&&a.anim!=='dive'?Math.round(h*.1):0,keepH=h-cut;
 ctx.drawImage(image,i*w,0,w,keepH,-w/2,submerged?(a.anim==='dive'?-Math.round(h*.72):-keepH):-h,w,keepH);
 ctx.restore();return true;
}
