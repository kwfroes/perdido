// O uçá ocupa uma vaga territorial com toca fixa. Não é teletransportado ao
// fugir; só se abriga quando chega à boca da toca. A água permanente é limite.
import {animalSenses,lineOfSight,perceive} from '../engine/perception.js';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function crabThreat(f,a,p){
 const profile=animalSenses(a),sight=perceive(f.collision,a,p,profile,{dark:f.night,rain:f.rain,lit:f.playerLit});
 const heard=f.sounds?.hear(f.collision,a,profile,{rain:f.rain,after:a._crabHeard||0,filter:e=>e.source===p});
 if(heard)a._crabHeard=heard.event;
 return !!(sight||heard&&heard.strength>.10);
}
export function crabStep(f,a,dt,p){
 const home={x:a.homeX,y:a.homeY},t=f.tide,wet=q=>!!t?.flooded(t.index(q.x,q.y-1));
 const needsShelter=!!(t?.info.stage===2||wet(home)||wet(a));
 const startled=crabThreat(f,a,p);
 a._crabQuiet=startled?0:(a._crabQuiet||0)+dt;
 if(a.sheltered){
   a.resting=true;a.state='den';a.anim='rest';a.alpha=0;
   if(!needsShelter&&a._crabQuiet>3.5&&distance(p,home)>40){
     a.sheltered=false;a.alpha=1;a.state='idle';a.anim='idle';a.timer=.5+a.rng();
   }return;
 }
 if(startled||needsShelter){a.state='flee';a.target=null;}
 if(a.state==='flee'){
   a.anim='flee';a.mind.reason=needsShelter?'regressa à toca com a maré':'foge para a própria toca';
   if(distance(a,home)<=2){
     // A conquista depende de presenciar a entrada, não de clicar na toca.
     if(distance(a,p)<=105&&(!f.night||f.playerLit||distance(a,p)<=45)&&lineOfSight(f.collision,p.x,p.y-2,a.x,a.y-2))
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
 // Escolhe pontos dentro da mesma clareira de lama (raio de 10 px);
 // verifica a geometria inteira, ida e volta, para que a toca seja alcançável.
 for(let k=0;k<10;k++){
   const angle=a.rng()*Math.PI*2,r=7+a.rng()*5,q={x:home.x+Math.cos(angle)*r,y:home.y+Math.sin(angle)*r*.65};
   if(!f.tileOk(a,q.x,q.y)||wet(q)||!lineOfSight(f.collision,home.x,home.y-2,q.x,q.y-2))continue;
   const move=f.collision.moveFoot(home.x,home.y,...a.def.foot,q.x-home.x,q.y-home.y);
   if(distance(move,q)>1)continue;
   const back=f.collision.moveFoot(q.x,q.y,...a.def.foot,home.x-q.x,home.y-q.y);
   if(distance(back,home)>1)continue;
   a.target=q;break;
 }
 a.timer=1+a.rng()*2;
}
