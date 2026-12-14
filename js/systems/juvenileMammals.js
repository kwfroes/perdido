// Juvenis dependentes: não executam o ataque/defesa dos adultos.
// A procura do adulto é local e não teleporta nem cria uma presa.
import {lifeProfile} from './populationLife.js';
import {lineOfSight,perceive,animalSenses} from '../engine/perception.js';
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const safeAdult=(a,q)=>q!==a&&q.species===a.species&&!q.young&&!q.companion&&!q._predated&&!q.sheltered&&!q._blockedSpawn&&q.hp!==0;
function pose(a,state,anim,goal){a.state=state;if(a.anim!==anim){a.anim=anim;a.animT=0;}a.mind.goal=goal;a.resting=state==='rest';}
export function juvenileMammalStep(f,a,dt,px,py,active){
 if(!a.young||!a.life||!lifeProfile(a)?.dependent||a.companion)return false;
 const c=a._juvenile||={scan:0,parent:null,threat:null,patrol:0};c.scan-=dt;c.patrol=(c.patrol||0)-dt;a.fleeT=Math.max(0,(a.fleeT||0)-dt);
 if(c.scan<=0){
  c.scan=.6+(a.id%5)*.07;
  const human=f._player||{x:px,y:py},env={dark:f.night,rain:f.rain,lit:f.playerLit};
  c.threat=!f.playerSafe&&d(a,human)<a.def.fear&&perceive(f.collision,a,human,animalSenses(a),env)?human:null;
  if(!c.threat&&a.fleeT>0)c.threat=a.lastThreat;
  if(!c.threat)for(const q of f.animals){if(q===a||q.young||q._predated||q.sheltered||!['onca','sucuarana','jacare','sucuri'].includes(q.species)||q.species===a.species||d(a,q)>75)continue;if(lineOfSight(f.collision,a.x,a.y-2,q.x,q.y-2)){c.threat=q;break;}}
  c.parent=f.animals.filter(q=>safeAdult(a,q)&&d(a,q)<Math.min(240,a.def.home)&&d(q,{x:a.homeX,y:a.homeY})<=a.def.home).sort((p,q)=>(p.id===a.life.parentId?-100:0)+d(a,p)-(q.id===a.life.parentId?-100:0)-d(a,q))[0]||null;
 }
 if(c.threat&&d(a,c.threat)<a.def.fear*1.4){
   pose(a,'flee','run','flee');if(f.escapeStep)f.escapeStep(a,c.threat,a.def.runSpeed||a.def.speed,dt);return true;
 }
 if(!active){pose(a,'rest','rest','rest');return true;}
 const p=c.parent;
 if(p&&safeAdult(a,p)){
  if(d(a,p)>44&&d(a,p)<260){
   pose(a,'walk','walk','routine');f.step(a,p.x,p.y,a.def.speed,dt);return true;
  }
  if(d(a,p)<55&&p.mealUntil>f.minutes){a.mind.needs.hunger=Math.max(0,a.mind.needs.hunger-dt*5);}
 }
 // Sem adulto visível, permanece no território; não ataca nem se
 // teletransporta. A simulação abstrata existente mantém a subsistência.
 if(a.mind.needs.thirst>55&&f.waterAt){
   if(!c.water&&c.patrol<=0){c.water=f.waterAt(a);if(c.water&&d(c.water,{x:a.homeX,y:a.homeY})>a.def.home)c.water=null;c.patrol=4;}
   if(c.water){if(d(a,c.water)>6){pose(a,'walk','walk','drink');if(f.step(a,c.water.x,c.water.y,a.def.speed,dt)<.01&&c.patrol<=0)c.water=null;return true;}a.mind.needs.thirst=Math.max(0,a.mind.needs.thirst-dt*15);pose(a,'idle','idle','drink');return true;}
 }else c.water=null;
 if(f.pickTarget&&a.mind.needs.fatigue<70){
   if(c.patrol<=0){c.patrol=4+a.rng()*5;c.target=f.pickTarget(a,20,65,a.x,a.y);if(c.target&&(d(c.target,{x:a.homeX,y:a.homeY})>a.def.home||p&&safeAdult(a,p)&&d(c.target,p)>75))c.target=null;}
   if(c.target&&d(a,c.target)>5){pose(a,'walk','walk','routine');if(f.step(a,c.target.x,c.target.y,a.def.speed,dt)<.01&&c.patrol<2)c.target=null;return true;}
 }
 pose(a,'rest','rest','rest');return true;
}
