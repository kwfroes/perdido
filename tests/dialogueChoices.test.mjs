import assert from 'node:assert/strict';
import {DialogueFlow} from '../js/systems/dialogueChoices.js';
import {Dialog} from '../js/ui/dialog.js';
import {VETERAN_DIALOGUES as scenes,VETERAN_DIALOGUE_BY_ID as byId} from '../js/data/veteranDialogues.js';
import {selectVeteranDialogue,eligibleVeteranDialogue,recordVeteranChoice,validVeteranDialogueState,VETERAN_HISTORY_MAX} from '../js/systems/veteranDialogues.js';
import {newVeteranState,validVeteranState} from '../js/systems/veteran.js';
assert.equal(scenes.length,125);assert.equal(Object.keys(byId).length,125);
assert.equal(scenes.filter(d=>d.when==='first').length,8);
const sceneIds=new Set(),allChoices=new Set();
for(const scene of scenes){
 assert(!sceneIds.has(scene.id));sceneIds.add(scene.id);assert(scene.prompt.length<=150);assert.equal(scene.choices.length,3);
 for(let i=0;i<scene.choices.length;i++){
  const c=scene.choices[i];assert(c.label.length>0&&c.label.length<=75&&c.reply.length>0&&c.reply.length<=160);assert(c.stance);
  allChoices.add(scene.id+':'+c.id);let calls=0;
  const flow=new DialogueFlow(scene,(choice,d)=>{assert.equal(choice,c);assert.equal(d,scene);calls++;assert.equal(flow.choose(i),null);return true;});
  assert.equal(flow.choose(-1),null);assert.equal(flow.choose(i),c.reply);assert.equal(flow.choose(i),null);assert.equal(calls,1);
 }
}
assert.equal(allChoices.size,375);
const keys=new Set();for(let i=0;i<500;i++){const s=newVeteranState();s.encounters=1;const d=selectVeteranDialogue(s,'seed-'+i,{rain:true});assert.equal(d.category,'first');keys.add(d.id);assert.equal(d,selectVeteranDialogue(s,'seed-'+i,{}));}
assert.equal(keys.size,8);
const s=newVeteranState();
const actor=()=>({code:'test',fingerprint:'test',x:50,y:50,dir:'down',heading:0,seq:0,talked:false,pause:0,mode:'explore',route:[]});
let seen=new Set();
for(let i=1;i<=100;i++){
 s.encounters=i;s.active=actor();
 const context={forest:true,clear:true};
 const selected=selectVeteranDialogue(s,'root',context);assert(eligibleVeteranDialogue(selected,i===1,context));
 if(i<=1+scenes.filter(d=>eligibleVeteranDialogue(d,false,context)).length){assert(!seen.has(selected.id));seen.add(selected.id);}
 s.active.dialogueId=selected.id;assert(validVeteranDialogueState(s));
 const before=JSON.stringify(s);
 const flow=new DialogueFlow(selected,c=>recordVeteranChoice(s,s.active,selected,c.id));
 assert.equal(JSON.stringify(s),before); // opening / cancellation does not commit
 assert(flow.choose(1));assert(s.active.talked);assert(validVeteranDialogueState(s));assert(!recordVeteranChoice(s,s.active,selected,'1'));
}
assert.equal(s.dialogueHistory.length,VETERAN_HISTORY_MAX);
const invalid=structuredClone(s);invalid.dialogueHistory.at(-1).choice='999';assert(!validVeteranDialogueState(invalid));assert(!validVeteranState(invalid));
const legacy=newVeteranState();delete legacy.dialogueHistory;assert(validVeteranState(legacy));
for(const context of ['rain','night','forest','dry','mangrove','cold','coast','thirst','hunger','tired','hurt','clear']){
 const ss={encounters:2,dialogueHistory:[{encounter:1,dialogue:'first-shore',choice:'1'}]};
 assert.equal(selectVeteranDialogue(ss,'test',{[context]:true}).when,context);
}
// Adapter UI, no DOM needed. Test all text layouts, touch rows and cancel.
const ctx={save(){},restore(){},fillRect(){},strokeRect(){},fillText(){},measureText(t){return {width:t.length*(parseInt(this.font.match(/\d+/)?.[0]||'10')*.61)};}};
const d=new Dialog();
for(const [w,h] of [[640,360],[320,180],[480,220],[720,320],[256,180]]){
 for(const scene of scenes){
  let calls=0;d.touch=true;d.showChoices('Viajante',scene,()=>{calls++;return true;});d.draw(ctx,w,h);
  assert(d.hits.box.y+d.hits.box.h<=h,scene.id+' '+w+'x'+h+' overflow '+JSON.stringify(d.hits.box));
  const row=d.hits.rows[1];assert(row.y+row.h<=h);
  assert(d.tap(0,0));assert.equal(calls,0);assert(d.tap(row.x+1,row.y+1));assert.equal(calls,1);assert.equal(d.text,scene.choices[1].reply);
  d.draw(ctx,w,h);const next=d.hits.next;assert(next.y+next.h<=h);d.tap(next.x+1,next.y+1);assert(!d.isOpen);
 }
}
d.touch=false;let picked;d.showChoices('Viajante',scenes[0],c=>{picked=c.id;});const input=(...keys)=>({wasPressed:k=>keys.includes(k)});
d.handle(input('ArrowDown'));assert.equal(d.sel,1);d.handle(input('Enter'));assert.equal(picked,'2');d.handle(input('Enter'));assert(!d.isOpen);
d.showChoices('Viajante',scenes[0],()=>assert.fail('cancelled'));d.handle(input('Escape'));assert(!d.isOpen);
d.show('Morador','Olá');d.advance();assert(d.isOpen);d.advance();assert(!d.isOpen); // legacy preserved
console.log('OK | 125 cenas, 375 caminhos, seleção contextual, variação, escolha idempotente, histórico limitado e layouts de toque/teclado.');
