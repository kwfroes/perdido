import {FAUNA_DIARY,FAUNA_KEYS} from '../data/faunaDiary.js';
import {CONFIG} from '../core/config.js';
import {canObserveCat,isBigCat} from './bigCats.js';
import {lineOfSight,occluders} from '../engine/perception.js';
import {isRiverHunter} from './riverHunters.js';
import {penguinSubmerged} from './penguins.js';
const own=k=>Object.hasOwn(FAUNA_DIARY,k);
const day=t=>Math.floor(t/1440);
export const diarySpecies=t=>t?.species==='girino'?'cururu':own(t?.species)?t.species:({oyster_bed:'ostra',hive_busy:'urucu',hive_defensive:'abelhas'})[t?.kind||t?.type]||null;
export const fishSpecies=f=>({'cavala':'cavala','tilápia':'tilapia','lambari':'lambari','tainha':'tainha','robalo':'robalo','truta-arco-íris':'truta'})[f?.label]||null;
export function restoreFaunaDiary(raw){
 const out={};
 for(const k of FAUNA_KEYS){const e=raw?.[k];if(!e||!Number.isInteger(e.count)||e.count<1||e.count>3||!Number.isFinite(e.at)||e.at<0||typeof e.encounter!=='string'||!e.encounter.length||e.encounter.length>120)continue;out[k]={count:e.count,at:e.at,encounter:e.encounter,seen:[...new Set([...(Array.isArray(e.seen)?e.seen.filter(x=>typeof x==='string'&&x.length>0&&x.length<=120).slice(0,3):[]),e.encounter])].slice(-3)};}
 return out;
}
export function nextFaunaFact(diary,k,now,encounter){
 if(!own(k)||!Number.isFinite(now)||now<0||typeof encounter!=='string'||!encounter.length||encounter.length>120)return null;
 const e=diary[k],same=!!e&&day(now)===day(e.at),seen=same?(e.seen||[e.encounter]):[];
 if(e&&(e.count>=3||now<e.at||same&&(seen.includes(encounter)||now-e.at<30)))return null;
 return {count:(e?.count||0)+1,at:now,encounter,seen:[...seen,encounter]};
}
export function recordFauna(diary,k,now,encounter){
 const e=nextFaunaFact(diary,k,now,encounter);if(!e)return null;diary[k]=e;return {key:k,count:e.count,text:FAUNA_DIARY[k].facts[e.count-1]};
}
const region=g=>g.regionAtlas?.active||'C';
export const faunaEncounter=(g,t)=>region(g)+':'+(t.kind||t.type||t.species)+':'+String(t.id??(Math.round(t.x)+','+Math.round(t.y)));
export function canObserveFauna(g,t){
 if(!diarySpecies(t)||!g.fauna||g.cave||g.wreck||g.player.swimming||g.boat?.sailing)return false;
 if(isBigCat(t))return canObserveCat(g,t);
 const p=g.player,animal=g.fauna.animals.includes(t);
 if(animal){
  if(!g.fauna.present(t)||t.sheltered||t._blockedSpawn||t.companion?.aboard||t.companion?.shelter||t.alt>4||t.lift>12||penguinSubmerged(t)||isRiverHunter(t)&&t.state==='dive'||t.alpha<.45||t.def.ambush?.hidden&&t.state==='rest')return false;
  return Math.hypot(t.x-p.x,t.y-p.y)<=CONFIG.INTERACT_RANGE+6&&lineOfSight(g.fauna.collision,p.x,p.y-2,t.x,t.y-2);
 }
 if(t.kind==='oyster_bed')return g.fauna.props.includes(t)&&!t.hidden&&!g.tideDepthAt?.(t.x,t.y)&&Math.hypot(t.x-p.x,t.y-p.y)<=28&&lineOfSight(g.collision,p.x,p.y-2,t.x,t.y-2);
 if(!g.objects.includes(t)||t.hidden||!t.hit)return false;
 const r=t.hit,x=Math.max(r.x,Math.min(p.x,r.x+r.w)),y=Math.max(r.y,Math.min(p.y-2,r.y+r.h));
 return Math.hypot(p.x-x,p.y-2-y)<=CONFIG.INTERACT_RANGE&&occluders(g.collision,p.x,p.y-2,x,y).every(c=>c===t.collider);
}
export function observationAction(g,a,held){return !a||['catchInfo','observeCat','observeBoa'].includes(a.kind)||!held&&['catch','melee','shoot','oysterHarvest','defensiveHoney','honey'].includes(a.kind);}
export function faunaObservation(g,t){
 if(!g.skills?.fauna||!canObserveFauna(g,t))return null;
 const k=diarySpecies(t),encounter=faunaEncounter(g,t);
 return nextFaunaFact(g.skills.fauna,k,g.clock.minutes,encounter)?{k,encounter}:null;
}
