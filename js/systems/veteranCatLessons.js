// Conhecimento global e memória individual. Não são habilidades de caça, itens ou presentes.
import {VETERAN_CATS} from '../data/veteranCompanions.js';
export const CAT_LESSON_TEXT='Ao encontrar um gato-do-mato, mantenha-se baixo, mostre filé de peixe cru, fique parado e deixe que ele se aproxime. Se recuar, dê espaço.';
export const CAT_LESSON_ID='paciencia_felina';
export function validCatKnowledge(s,now=Infinity){
 const m=s.catMemory,l=s.lessons;
 if(m!==undefined){if(!m||typeof m!=='object'||Array.isArray(m)||Object.keys(m).length>Object.keys(VETERAN_CATS).length)return false;
  for(const [id,r] of Object.entries(m)){if(!Object.hasOwn(VETERAN_CATS,id)||!r||!Number.isInteger(r.first)||!Number.isInteger(r.last)||r.first<1||r.last<r.first||r.last>s.encounters||!Number.isInteger(r.petCount)||r.petCount<0||VETERAN_CATS[id].petChance===0&&r.petCount!==0||r.petCount>Math.min(5,r.last-r.first+1)||!(r.lastPet===null||Number.isInteger(r.lastPet)&&r.lastPet>=r.first&&r.lastPet<=r.last)||((r.petCount===0)!==(r.lastPet===null)))return false;}}
 if(l===undefined)return true;
 if(!l||typeof l!=='object'||Array.isArray(l)||Object.keys(l).some(k=>k!=='catFamiliarity'))return false;
 const r=l.catFamiliarity;
 if(r===undefined)return true;
 if(!r||!Number.isInteger(r.encounter)||r.encounter<1||r.encounter>s.encounters||!Number.isInteger(r.day)||r.day<1||r.day>Math.min(1e7,Math.floor(now/1440)+1)||!Object.values(m||{}).some(v=>v.first<=r.encounter))return false;
 // O histórico recente, se ainda contiver o encontro, precisa confirmar a escolha explícita.
 const h=s.dialogueHistory?.find(h=>h.encounter===r.encounter);
 if(h&&(h.choice!=='1'||!['cats-lesson-present','cats-lesson-memory'].includes(h.dialogue)))return false;
 if(!h&&(!(s.dialogueHistory?.length===64&&r.encounter<s.dialogueHistory[0].encounter)||!s.dialogueSeen?.some(id=>['cats-lesson-present','cats-lesson-memory'].includes(id))))return false;
 return true;
}
export function rememberCat(s,id){
 if(!Object.hasOwn(VETERAN_CATS,id)||!s.active?.companions?.some(c=>c.id===id)||!s.encounters)return null;
 s.catMemory??={};const r=s.catMemory[id]??={first:s.encounters,last:s.encounters,petCount:0,lastPet:null};r.last=s.encounters;return r;
}
export function petCat(s,id){if(VETERAN_CATS[id]?.petChance===0)return false;const r=rememberCat(s,id);if(!r||r.lastPet===s.encounters)return false;r.petCount=Math.min(5,r.petCount+1);r.lastPet=s.encounters;return true;}
export function catLessonContext(s,present){
 const ready=(s.relationship?.affinity??0)>=25&&!s.lessons?.catFamiliarity;
 const prior=Object.values(s.catMemory||{}).some(r=>r.first<s.encounters);
 return {catPresent:present,catLessonPresent:ready&&present,catLessonMemory:ready&&!present&&prior};
}
export function learnCatLesson(s,scene,choice,context,day){
 if(!Number.isInteger(day)||day<1||!choice?.lesson||choice.id!=='1'||!['cats-lesson-present','cats-lesson-memory'].includes(scene?.id)||!context?.[scene.when]||s.lessons?.catFamiliarity||!s.active?.talked)return false;
 const r=s.dialogueHistory?.at(-1);if(r?.encounter!==s.encounters||r.dialogue!==scene.id||r.choice!==choice.id)return false;
 if(!Object.values(s.catMemory||{}).some(v=>v.first<=s.encounters))return false;
 s.lessons??={};s.lessons.catFamiliarity={encounter:s.encounters,day};return true;
}
export function catFoodMultiplier(a,learned){return learned&&a?.species==='gato'&&!a.companion?2:1;}
