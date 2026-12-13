import {VETERAN_CATS,EVA_ID,DOLLY_ID,MARVEL_ID,MARVIN_ID,CAT_ROWS,validCompanionSheet,companionFrame} from '../data/veteranCompanions.js';
import {quadrupedDirection} from '../data/quadrupedSprites.js';
import {TERRAIN,TILE} from '../world/constants.js';
import {streamSeed} from '../world/seed.js';
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),pt=p=>({x:p.x,y:p.y});
const polar=(p,a,r)=>({x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r});
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const finitePoint=(p,max)=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.y>=0&&p.x<max&&p.y<max;
const modes=['follow','explore','return','wait','avoid'];
const combinations=[[],[MARVEL_ID,MARVIN_ID],[DOLLY_ID],[EVA_ID,DOLLY_ID],[EVA_ID]];
export function companionComposition(key,encounter,available){
 const r=streamSeed(key,'veteran:cats:'+encounter)/4294967296;
 if(typeof available==='boolean')return available&&r<.8?[EVA_ID]:[]; // chamada legada
 const ids=combinations[r<.2?0:r<.42?1:r<.6?2:r<.68?3:4];
 return ids.every(id=>available?.[id])?ids.slice():[];
}
export function catGroupAvailable(s,ids){return ids.every(id=>validCompanionSheet(s.assets.veteranCats?.[id],id));}
export function validVeteranCompanions(list,max){
 if(list===undefined)return true;
 if(!Array.isArray(list)||list.length>2)return false;
 const ids=list.map(c=>c?.id);
 return combinations.some(group=>group.length===ids.length&&group.every(id=>ids.includes(id)))&&list.every(c=>finitePoint(c,max)&&Object.hasOwn(CAT_ROWS,c.dir)&&modes.includes(c.mode)&&Number.isInteger(c.seq)&&c.seq>=0&&c.seq<=1e7);
}
export function catSnapshot(c){return {id:c.id,x:c.x,y:c.y,dir:c.dir,mode:c.mode,seq:c.seq};}
export const catDry=(s,x,y)=>s.veteranTerrain(x,y)&&s.waterDepthAt(x,y)===0;
// Uma maré/cheia pode ocupar o chão já alcançado. Só permite fugir pelo terreno inundado, nunca entrar no leito do rio/mar.
export function catGroundEscape(s,x,y){const W=s.world,tx=Math.floor(x/TILE),ty=Math.floor((y-1)/TILE);return tx>=0&&ty>=0&&tx<W.W&&ty<W.H&&W.terrain[ty*W.W+tx]!==TERRAIN.WATER&&s.waterDepthAt(x,y)<=1;}
export function catTravel(s,c,x,y){return catDry(s,x,y)||(!catDry(s,c.x,c.y)&&catGroundEscape(s,x,y));}
function free(s,c,p,dynamic=true){return s.agentPhysics.free(c,p.x,p.y,...VETERAN_CATS[c.id].foot,(x,y)=>catDry(s,x,y),dynamic);}
function segment(s,c,p){return s.agentNav.segment(c,c,p,...VETERAN_CATS[c.id].foot,(x,y)=>catDry(s,x,y));}
function roll(s,c,tag){return streamSeed(s.regionAtlas.rootCode||s.world.code,`veteran:cat:${s.veteran.encounters}:${c.id}:${c.seq}:${tag}`)/4294967296;}
export function spawnVeteranCats(s,ids,owner,heading,observed){
 const cats=[];
 for(const id of ids){
  const c={id,dir:'down',mode:'follow',seq:0};let found=null;
  search:for(const r of [28,40,54])for(const turn of [Math.PI,2.2,-2.2,1.4,-1.4,0]){
   const q=polar(owner,heading+turn,r);Object.assign(c,q);
   if(cats.every(other=>d(other,q)>=23)&&!observed(q)&&free(s,c,q)&&s.agentNav.segment(c,owner,q,...VETERAN_CATS[id].foot,(x,y)=>catDry(s,x,y))){found=q;break search;}
  }
  if(!found)return null;
  Object.assign(c,found);c.dir=quadrupedDirection(owner.x-c.x,owner.y-c.y);cats.push(c);
 }
 return cats;
}
export function restoreVeteranCats(s,a){
 const cats=a.companions||[];
 if(!catGroupAvailable(s,cats.map(c=>c.id)))return false;
 if(s.cave)return true;
 const placements=[];
 for(const c of cats){
  const spec=VETERAN_CATS[c.id],safe=p=>placements.every(q=>d(q,p)>=20)&&free(s,c,p,false)&&d(p,a)>=14&&d(p,a)<=190;
  let found=safe(c)?pt(c):null;
  if(!found){search:for(const r of [28,40,56,72])for(let i=0;i<16;i++){const p=polar(a,i*Math.PI/8,r);if(safe(p)&&s.agentNav.segment(c,a,p,...spec.foot,(x,y)=>catDry(s,x,y))){found=p;break search;}}}
  if(!found)return false;placements.push(found);
 }
 cats.forEach((c,i)=>Object.assign(c,placements[i]));
 return true;
}
export function registerVeteranCats(s,a){const cats=a.companions||[];if(!catGroupAvailable(s,cats.map(c=>c.id)))return;for(const c of cats)s.agentPhysics.set(c,...VETERAN_CATS[c.id].foot,'veteran-cat');}
export function removeVeteranCats(s,a){for(const c of a.companions||[]){s.agentPhysics.remove(c);s.agentPhysics.unreserve(c);}}
function targetNear(s,c,owner,radii,base){
 for(const r of radii)for(const turn of [0,.65,-.65,1.3,-1.3,2.2,-2.2,Math.PI]){
  const p=polar(owner,base+turn,r);
  if(d(c,p)>10&&free(s,c,p)&&segment(s,c,p))return p;
 }
 return null;
}
function threatTarget(s,c,a,threat){
 const base=angle(threat,c);for(const r of [70,48,30])for(const off of [0,.5,-.5,1,-1,1.5,-1.5]){
  const q=polar(c,base+off,r);if(d(q,a)<=154&&d(q,threat)>d(c,threat)+12&&free(s,c,q)&&segment(s,c,q))return q;
 }
 return null;
}
function choose(s,c,a){
 const spec=VETERAN_CATS[c.id],dist=d(c,a);c.seq++;c.pose=null;
 const pair=(a.companions||[]).find(other=>other.id===spec.pair);
 const toward=angle(a,c);c._think=1.8+roll(s,c,'think')*1.6;
 if(dist>spec.returnAt||a.moving&&dist>spec.comfort+16){
  c.mode=dist>spec.returnAt?'return':'follow';
  // Primeiro tenta um ponto próximo ao dono; depois usa o rastro terrestre recente.
  c._target=targetNear(s,c,a,[34,48,22],toward);
  if(!c._target){const trail=a._catTrail||[];for(let i=trail.length-1;i>=0;i--){const p=trail[i];if(d(c,p)>14&&free(s,c,p)&&segment(s,c,p)){c._target=pt(p);break;}}}
  if(!c._target){for(const r of [32,48,64]){const p=polar(a,toward,r);if(free(s,c,p,false)){c._target=p;break;}}}
 }else if(pair&&d(c,pair)>64){
  c.mode='follow';c._target=targetNear(s,c,pair,[30,42],angle(pair,c));
 }else if(c.id===MARVEL_ID&&!a.moving&&!s.player.moving&&d(c,s.player)<55&&d(s.player,a)<65&&d(c,s.player)>23){
  c.mode='follow';c._target=targetNear(s,c,s.player,[19,24],angle(s.player,c));
 }else if(c.id===MARVEL_ID&&!a.moving&&dist>spec.comfort){
  c.mode='follow';c._target=targetNear(s,c,a,[24,32],toward);
 }else if(roll(s,c,'play')<spec.playChance){
  c.mode='explore';const base=roll(s,c,'angle')*Math.PI*2;
  c._target=targetNear(s,c,a,[spec.exploreRadius,Math.min(66,spec.exploreRadius),40],base);
 }else{c.mode='wait';c.pose=roll(s,c,'pose')<.5?'look':'sit';c._target=null;c._think=c.id===DOLLY_ID?5+roll(s,c,'pause')*7:1+roll(s,c,'pause')*1.5;if(c.id===DOLLY_ID)c.pose=roll(s,c,'rest')<.55?'stretch':'sleep';}
 if(!c._target&&c.mode!=='wait'){c.mode='wait';c.pose='look';}
}
export function stepVeteranCats(s,a,dt){
 const cats=a.companions||[];if(!cats.length||!catGroupAvailable(s,cats.map(c=>c.id)))return;
 const trail=a._catTrail||=[];if(!trail.length||d(trail.at(-1),a)>24){if(catDry(s,a.x,a.y))trail.push(pt(a));if(trail.length>32)trail.shift();}
 for(const c of cats){
  if(!validCompanionSheet(s.assets.veteranCats?.[c.id],c.id))continue;
  const spec=VETERAN_CATS[c.id],dist=d(c,a);c.moving=false;c._think=(c._think||0)-dt;c._hold=Math.max(0,(c._hold||0)-dt);c._fear=Math.max(0,(c._fear||0)-dt);c._dangerCheck=(c._dangerCheck||0)-dt;
  if(c._dangerCheck<=0){c._dangerCheck=.45;const p=s.player;const danger=s.veteranThreat(c)||(((p.running||p.swing)&&d(c,p)<30||c.id===MARVIN_ID&&d(c,p)<42)?p:null);
   if(danger){c._hold=0;c._fear=2.5;if(c.mode!=='avoid'||!c._target){c._target=threatTarget(s,c,a,danger);c.mode='avoid';c._think=1;c._nav=null;}}
  }
  if(c._hold>0&&dist<spec.returnAt&&!c._fear&&catDry(s,c.x,c.y))continue;
  if(c._fear>0&&!c._target){c.pose='look';continue;}
  if(!catDry(s,c.x,c.y)&&(!c._target||c.mode!=='avoid')){
   const q=s.agentPhysics.findFree(c,c.x,c.y,...spec.foot,(x,y)=>catDry(s,x,y),96);
   if(q){c._target=q;c.mode='avoid';c._think=3;}
  }
  if(c._target&&(!free(s,c,c._target,false)||d(c._target,a)>spec.exploreRadius+35))c._target=null;
  if(a.moving&&dist>spec.comfort+16&&c.mode==='wait'){c._think=0;c._target=null;}
  if(dist>spec.returnAt+25&&c.mode!=='return'&&c.mode!=='avoid'){c._target=null;c._think=0;}
  if(c._think<=0&&!c._target&&!c._fear)choose(s,c,a);
  else if(c._think<=0&&['follow','return'].includes(c.mode)){c._target=null;choose(s,c,a);}
  if(!c._target)continue;
  const old=pt(c),speed=c.mode==='avoid'?spec.playPace*1.15:c.mode==='explore'||c.mode==='return'?spec.playPace:spec.pace;
  s.agentNav.move(c,c._target,speed,dt,...spec.foot,(x,y)=>catTravel(s,c,x,y));
  const dx=c.x-old.x,dy=c.y-old.y,moved=Math.hypot(dx,dy);
  if(moved>.03){c.moving=true;c.dir=quadrupedDirection(dx,dy,c.dir);c.stepAcc=(c.stepAcc||0)+moved;c.pose=null;}
  c._stuck=moved>.03?0:(c._stuck||0)+dt;
  c._blocked=moved>.03?0:(c._blocked||0)+dt;
  if(d(c,c._target)<2||c._stuck>2.5){c._target=null;c._think=c._stuck>2.5?.2:.25+roll(s,c,'linger')*.7;c._stuck=0;}
 }
}
export function recoverDisconnectedCats(s,a,dt,observed){
 const cats=a.companions||[];
 for(const c of cats)c._separation=d(c,a)<142?0:(c._separation||0)+dt;
 const groups=cats.some(c=>VETERAN_CATS[c.id].pair)?[cats]:cats.map(c=>[c]);
 for(const group of groups){
  if(!group.some(c=>c._separation>=8)||observed(a)||group.some(observed))continue;
  const placements=spawnVeteranCats(s,group.map(c=>c.id),a,a.heading,observed);
  if(!placements)continue;
  group.forEach((c,i)=>{Object.assign(c,pt(placements[i]));c._target=null;c._nav=null;c._avoid=null;c._think=0;c._separation=0;c._blocked=0;s.agentPhysics.sync(c);});
 }
}
export function catNeedsRegroup(s,a){return (a.companions||[]).find(c=>validCompanionSheet(s.assets.veteranCats?.[c.id],c.id)&&d(a,c)>142)||null;}
export function catEntities(s,view){const cats=s.veteran.active?.companions||[];if(!catGroupAvailable(s,cats.map(c=>c.id)))return [];return cats.filter(c=>c.x+22>=view.x-8&&c.x-22<=view.x+view.w+8&&c.y+4>=view.y-8&&c.y-38<=view.y+view.h+8).map(c=>({veteranCat:c,sortY:c.y}));}
export function drawVeteranCat(s,ctx,c){
 const spec=VETERAN_CATS[c.id],im=s.assets.veteranCats?.[c.id];if(!validCompanionSheet(im,c.id))return;
 const f=companionFrame(c),[ax,ay]=spec.anchor,z=spec.cell,px=Math.round(c.x-ax),py=Math.round(c.y-ay),wet=s.waterDepthAt(c.x,c.y)>0;
 if(wet){const cut=ay-4;ctx.drawImage(im,f.col*z,f.row*z,z,cut,px,py,z,cut);ctx.strokeStyle='rgba(224,248,255,.68)';ctx.beginPath();ctx.ellipse(c.x,c.y-4,7,2,0,0,Math.PI*2);ctx.stroke();}
 else{ctx.fillStyle='rgba(0,0,0,.19)';ctx.beginPath();ctx.ellipse(c.x,c.y-2,7,2.4,0,0,Math.PI*2);ctx.fill();ctx.drawImage(im,f.col*z,f.row*z,z,z,px,py,z,z);}
}
