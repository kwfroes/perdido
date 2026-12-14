import {heldItem} from './activeHand.js';
import {lineOfSight} from '../engine/perception.js';
import {scheduleRenewal,removeWildlife} from '../systems/ecology.js';
import {crabNeedsShelter} from '../systems/crabs.js';
export const CRAB_RANGE=17;
export function canCaptureCrab(g,a){
 const p=g.player;
 return !!(a?.def.behavior==='crab'&&g.fauna.animals.includes(a)&&g.fauna.present(a)&&!a.young&&!a.sheltered&&
   !['flee','climb','descend'].includes(a.state)&&a.lift<=2&&g.huntingAllowed()&&!p.wading&&!p.inWater&&!p.swing&&!heldItem(g)&&p.posture==='crawl'&&
   !crabNeedsShelter(g.fauna,a)&&Math.hypot(a.x-p.x,a.y-p.y)<=(a.def.crab?.range||CRAB_RANGE)&&lineOfSight(g.collision,p.x,p.y-2,a.x,a.y-2));
}
export function crabAction(g,a){
 return canCaptureCrab(g,a)?{kind:'crabCapture',label:'Capturar '+a.def.label.replace('Caranguejo-','').toLowerCase()}:
  {kind:'catchInfo',label:a.label||a.def.label,why:a.young?'É jovem. Deixe crescer.':a.state==='flee'||a.sheltered||a.lift>2?'O animal procurou refúgio. Espere à distância.':'Mão livre (H), rasteje e se aproxime sem alertá-lo.'};
}
export function captureCrab(g,a){
 if(!canCaptureCrab(g,a)){g.toast('O animal escapou ou está fora de alcance.',2);return true;}
 if(!removeWildlife(g,a)){g.agentPhysics?.remove(a);g.fauna.animals=g.fauna.animals.filter(q=>q!==a);g.caught.add(a.id);scheduleRenewal(g,a);}
 g.interaction.target=null;g.give(a.def.crab?.food||'carne_uca',1);g.gain('coleta',8);g.toast('Capturou '+a.def.label.toLowerCase()+'! Asse na fogueira ou no fogão.',3);return true;
}
