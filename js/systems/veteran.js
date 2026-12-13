import {validCamp,campInside} from './veteranCamp.js';
import {validCatKnowledge} from './veteranCatLessons.js';
import {validVeteranCompanions} from './veteranCompanions.js';
import {validVeteranDiscoveryState} from './veteranDiscoveries.js';
import {newVeteranRelationship,validVeteranRelationship} from './veteranRelationship.js';
// Identidade e agenda próprias, independentes da atribuição procedural dos moradores.
import {validVeteranDialogueState} from './veteranDialogues.js';
import {streamSeed} from '../world/seed.js';
import {VETERAN_SPRITES} from '../data/veteranSprites.js';
export const VETERAN_ID='npc_veterano_001';
export const VETERAN_RULES=Object.freeze({firstDay:3,chance:.12,cooldown:5,departureSeconds:12,margin:96,followRadius:180,pace:30});
export const VETERAN_PERSONALITY=Object.freeze({id:VETERAN_ID,calm:true,observant:true,independent:true,generous:true,reserved:true});
export function veteranDay(minutes){return Math.floor(minutes/1440)+1;}
export function veteranRoll(key,day){return streamSeed(key,'veteran:day:'+day)/4294967296;}
export function newVeteranState(){return {version:1,encounters:0,nextEligibleDay:3,lastEvaluatedDay:null,pendingDay:null,active:null,dialogueHistory:[],dialogueSeen:[],discoveries:[],catMemory:{},lessons:{},relationship:newVeteranRelationship()};}
const record=x=>x&&typeof x==='object'&&!Array.isArray(x);
const uint=x=>Number.isSafeInteger(x)&&x>=0&&x<=10000000;
const pt=(p,max)=>record(p)&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.y>=0&&p.x<max&&p.y<max;
export function validVeteranState(s,max=12800,code=null,now=Infinity){
 if(!record(s)||s.version!==1||!uint(s.encounters)||!uint(s.nextEligibleDay)||s.nextEligibleDay<3)return false;
 for(const k of ['lastEvaluatedDay','pendingDay'])if(s[k]!==null&&(!uint(s[k])||s[k]<1))return false;
 if(s.pendingDay!==null&&s.pendingDay!==s.lastEvaluatedDay)return false;
 if(!validCatKnowledge(s,now)||!validVeteranDialogueState(s)||!validVeteranRelationship(s)||!validVeteranDiscoveryState(s))return false;
 const a=s.active;
 if(a===null)return true;
 return validVeteranCompanions(a.companions,max)&&validCamp(a.camp,max,1+(a.companions?.length||0))&&(!a.camp||a.camp.phase!=='rest'||[a,...(a.companions||[])].every(q=>campInside(a.camp,q)))&&s.encounters>0&&s.pendingDay===null&&pt(a,max)&&typeof a.code==='string'&&a.code.length<=100&&(!code||a.code===code)&&typeof a.fingerprint==='string'&&a.fingerprint.length<=128&&
 Object.hasOwn(VETERAN_SPRITES.rows,a.dir)&&Number.isFinite(a.heading)&&Math.abs(a.heading)<=Math.PI*2&&uint(a.seq)&&typeof a.talked==='boolean'&&
 Number.isFinite(a.pause)&&a.pause>=0&&a.pause<=60&&['explore','inspect','rest','shelter','avoid'].includes(a.mode)&&
 Array.isArray(a.route)&&a.route.length<=32&&a.route.every(p=>pt(p,max));
}
export function evaluateVeteranDay(state,key,day){
 if(state.active||day<state.nextEligibleDay||state.lastEvaluatedDay===day)return false;
 if(state.lastEvaluatedDay!==null&&day<state.lastEvaluatedDay)return false;
 state.lastEvaluatedDay=day;
 state.pendingDay=veteranRoll(key,day)<VETERAN_RULES.chance?day:null;
 return state.pendingDay===day;
}
export function endVeteran(state,day){
 if(!state.active)return false;
 state.active=null;state.pendingDay=null;state.nextEligibleDay=Math.max(state.nextEligibleDay,day+VETERAN_RULES.cooldown);return true;
}
export function veteranVisible(a,view,margin=0){
 return a.x+24>=view.x-margin&&a.x-24<=view.x+view.w+margin&&a.y>=view.y-margin&&a.y-64<=view.y+view.h+margin;
}
export function veteranObserved(a,view,player){
 return veteranVisible(a,view,VETERAN_RULES.margin)||Math.hypot(a.x-player.x,a.y-player.y)<=VETERAN_RULES.followRadius;
}
