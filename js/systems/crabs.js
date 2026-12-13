// Crustáceos com territórios fixos: uçá (lama), guaiamum (terra elevada)
// e aratu (raiz). O movimento nunca teletransporta o animal ao refúgio.
import {animalSenses,lineOfSight,perceive} from '../engine/perception.js';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function crabNeedsShelter(f,a){
 const t=f.tide,wet=q=>!!t?.flooded(t.index(q.x,q.y-1));
 return !!(a.species==='uca'&&t?.info.stage===2||wet({x:a.homeX,y:a.homeY})||wet(a));
}
export function crabThreat(f,a,p){
 const profile=animalSenses(a),sight=perceive(f.collision,a,p,profile,{dark:f.night,rain:f.rain,lit:f.playerLit});
 const heard=f.sounds?.hear(f.collision,a,profile,{rain:f.rain,after:a._crabHeard||0,filter:e=>e.source===p});
 if(heard)a._crabHeard=heard.event;
 return !!(sight||heard&&heard.strength>.10);
}
export function crabStep(f,a,dt,p){
 const home={x:a.homeX,y:a.homeY},t=f.tide,wet=q=>!!t?.flooded(t.index(q.x,q.y-1)),cfg=a.def.crab||{};
 const needsShelter=crabNeedsShelter(f,a);
 const startled=crabThreat(f,a,p);
 a._crabQuiet=startled?0:(a._crabQuiet||0)+dt;
 if(a.sheltered){
   a.resting=true;a.state='den';a.anim='rest';a.alpha=0;
   if(!needsShelter&&a._crabQuiet>(cfg.quiet||3.5)&&distance(p,home)>40){
     a.sheltered=false;a.alpha=1;a.timer=.5+a.rng();
     a.state=cfg.climb?'descend':'idle';a.anim=cfg.climb?'walk':'idle';
     if(cfg.climb)a.lift=cfg.climb;
   }return;
 }
 if(a.state==='descend'&&!startled&&!needsShelter){
   a.lift=Math.max(0,a.lift-22*dt);if(a.lift<=0){a.state='idle';a.anim='idle';}return;
 }
 if(startled||needsShelter||a.state==='descend'){a.state='flee';a.target=null;}
 if(a.state==='flee'||a.state==='climb'){
   a.anim='flee';a.mind.reason=needsShelter?'procura refúgio da maré':cfg.climb?'escala a raiz':'foge para a própria toca';
   if(distance(a,home)<=2){
     if(cfg.climb&&a.lift<cfg.climb){
       a.state='climb';a.lift=Math.min(cfg.climb,a.lift+26*dt);return;
     }
     if(a.species==='uca'&&distance(a,p)<=105&&(!f.night||f.playerLit||distance(a,p)<=45)&&lineOfSight(f.collision,p.x,p.y-2,a.x,a.y-2))
       f.events.push({kind:'ucaRetreat',a});
     a.sheltered=true;a.alpha=0;a.state='den';a.anim='rest';a.resting=true;a._crabQuiet=0;return;
   }
   f.step(a,home.x,home.y,a.def.runSpeed,dt);return;
 }
 if(a.target){
   a.state='walk';a.anim='walk';
   if(distance(a,a.target)<2||f.step(a,a.target.x,a.target.y,a.def.speed,dt)<.01){a.target=null;a.state='idle';a.anim='eat';a.timer=1+a.rng()*2;}return;
 }
 a.state='idle';a.anim=a.anim==='eat'?'eat':'idle';a.timer-=dt;
 if(a.timer>0)return;
 const [min,max]=cfg.roam||[7,12];
 for(let k=0;k<10;k++){
   const angle=a.rng()*Math.PI*2,r=min+a.rng()*(max-min),q={x:home.x+Math.cos(angle)*r,y:home.y+Math.sin(angle)*r*.65};
   if(!f.tileOk(a,q.x,q.y)||wet(q)||!lineOfSight(f.collision,home.x,home.y-2,q.x,q.y-2))continue;
   const move=f.collision.moveFoot(home.x,home.y,...a.def.foot,q.x-home.x,q.y-home.y);
   if(distance(move,q)>1)continue;
   const back=f.collision.moveFoot(q.x,q.y,...a.def.foot,home.x-q.x,home.y-q.y);
   if(distance(back,home)>1)continue;
   a.target=q;break;
 }
 a.timer=1+a.rng()*2;
}
