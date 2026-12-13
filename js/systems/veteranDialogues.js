import {streamSeed} from '../world/seed.js';
import {VETERAN_DIALOGUES,VETERAN_DIALOGUE_BY_ID} from '../data/veteranDialogues.js';
export const VETERAN_HISTORY_MAX=64;
// First = primeira conversa resolvida (não simplesmente a primeira materialização).
export function eligibleVeteranDialogue(d,first,context={}) {
 if(d.when==='first')return first;
 if(first)return false;
 return ['any','return'].includes(d.when)||context[d.when]===true;
}
export function selectVeteranDialogue(state,key,context={}) {
 const history=state.dialogueHistory||[];
 const first=!history.length;
 const pool=VETERAN_DIALOGUES.filter(d=>eligibleVeteranDialogue(d,first,context));
 const lesson=pool.find(d=>d.when==='catLessonPresent'||d.when==='catLessonMemory');
 if(lesson&&!history.some(h=>h.dialogue===lesson.id&&state.encounters-h.encounter<4))return lesson;
 const last=new Map((state.dialogueSeen||[]).map(id=>[id,1]));
 for(const h of history)last.set(h.dialogue,h.encounter);
 // Prioridade ao contexto, sem repetir enquanto houver alternativa elegível inédita.
 const ranks=pool.map(d=>({d,seen:last.get(d.id)||0,priority:['hurt','thirst','hunger','tired','giftWater','giftFood','giftMedicine'].includes(d.when)?5:['discoveryReady','discoveryTrusted','lastWarm','lastHostile','lastGift','otherRegion','longBreak','reserved'].includes(d.when)?4:d.when.startsWith('gift')?3:['catPresent','catDollyPresent','catTwinsPresent','rain','night','forest','dry','mangrove','cold','coast','trusted','cordial','visited','village'].includes(d.when)?2:d.when==='clear'?1:0,roll:streamSeed(key,'veteran:dialogue:'+state.encounters+':'+d.id)}));
 ranks.sort((a,b)=>a.seen-b.seen||b.priority-a.priority||a.roll-b.roll||a.d.id.localeCompare(b.d.id));
 return ranks[0]?.d||null;
}
export function recordVeteranChoice(state,actor,scene,choiceId) {
 if(state.active!==actor||actor.talked||actor.dialogueId!==scene.id||VETERAN_DIALOGUE_BY_ID[scene.id]!==scene||!scene.choices.some(c=>c.id===choiceId))return false;
 const h=state.dialogueHistory||[];
 if(h.some(r=>r.encounter===state.encounters))return false;
 state.dialogueSeen=[...new Set([...(state.dialogueSeen||[]),...h.map(r=>r.dialogue),scene.id])];
 state.dialogueHistory=[...h,{encounter:state.encounters,dialogue:scene.id,choice:choiceId}].slice(-VETERAN_HISTORY_MAX);
 actor.talked=true;return true;
}
export function validVeteranDialogueState(s) {
 const h=s.dialogueHistory;
 const seen=s.dialogueSeen;if(seen!==undefined&&(!Array.isArray(seen)||seen.length>VETERAN_DIALOGUES.length||new Set(seen).size!==seen.length||seen.some(id=>typeof id!=='string'||!Object.hasOwn(VETERAN_DIALOGUE_BY_ID,id))))return false;
 if(h!==undefined) {
  if(!Array.isArray(h)||h.length>VETERAN_HISTORY_MAX)return false;
  let last=0;
  for(const r of h){
   if(!r||!Number.isSafeInteger(r.encounter)||r.encounter<=last||r.encounter>s.encounters||typeof r.dialogue!=='string'||!Object.hasOwn(VETERAN_DIALOGUE_BY_ID,r.dialogue)||!VETERAN_DIALOGUE_BY_ID[r.dialogue].choices.some(c=>c.id===r.choice))return false;
   last=r.encounter;
  }
 }
 const a=s.active;
 if(!a)return true;
 if(a.dialogueId!==undefined&&(typeof a.dialogueId!=='string'||!Object.hasOwn(VETERAN_DIALOGUE_BY_ID,a.dialogueId)))return false;
 const current=h?.find(r=>r.encounter===s.encounters);
 return current? a.talked===true&&a.dialogueId===current.dialogue : a.dialogueId===undefined||a.talked===false;
}
