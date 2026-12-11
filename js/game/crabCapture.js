import {heldItem} from './activeHand.js';
import {lineOfSight} from '../engine/perception.js';
import {scheduleRenewal} from '../systems/ecology.js';
export const CRAB_RANGE=17;
export function canCaptureCrab(g,a){
 const p=g.player;
 return !!(a?.species==='uca'&&g.fauna.animals.includes(a)&&g.fauna.present(a)&&!a.sheltered&&a.state!=='flee'&&
   g.huntingAllowed()&&!p.wading&&!p.inWater&&!p.swing&&!heldItem(g)&&p.posture==='crawl'&&
   g.tide?.info.stage!==2&&!g.tideDepthAt?.(a.x,a.y)&&Math.hypot(a.x-p.x,a.y-p.y)<=CRAB_RANGE&&
   lineOfSight(g.collision,p.x,p.y-2,a.x,a.y-2));
}
export function crabAction(g,a){
 return canCaptureCrab(g,a)?{kind:'crabCapture',label:'Capturar uçá'}:
  {kind:'catchInfo',label:'Caranguejo-uçá',why:a.state==='flee'||a.sheltered?'O uçá procurou a toca. Espere à distância.':'Mão livre (H), rasteje e se aproxime sem alertá-lo.'};
}
export function captureCrab(g,a){
 if(!canCaptureCrab(g,a)){g.toast('O uçá escapou ou está fora de alcance.',2);return true;}
 g.agentPhysics?.remove(a);g.fauna.animals=g.fauna.animals.filter(q=>q!==a);g.caught.add(a.id);scheduleRenewal(g,a);
 g.interaction.target=null;g.give('carne_uca',1);g.gain('coleta',8);g.toast('Capturou um uçá! Asse na fogueira ou no fogão.',3);return true;
}
