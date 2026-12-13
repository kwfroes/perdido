import assert from 'node:assert/strict';
import {NPC_RESPONSES,validNpcResponse} from '../js/data/npcResponses.js';
import {npcResponseContext,npcResponseScene,resolveNpcResponse,playerResponseMemory} from '../js/systems/npcResponses.js';
import {npcPlayerAffinity,profileTrust} from '../js/systems/npcPersonality.js';
import {narrativeOf,npcMind,identityOf,snapshotIdentity,restoreIdentity,relationshipStage} from '../js/systems/npcIdentity.js';
import {Dialog} from '../js/ui/dialog.js';
import {VETERAN_DIALOGUES as scenes} from '../js/data/veteranDialogues.js';
import {newVeteranState} from '../js/systems/veteran.js';
import {selectVeteranDialogue,recordVeteranChoice,validVeteranDialogueState} from '../js/systems/veteranDialogues.js';
const village={name:'Vila',isle:1};
const make=(id,style='cauteloso',empathy=50)=>({id,seed:29,role:'morador',village,sex:'f',name:'Lia',profile:{comunicacao:{estilo:style},personalidade:{empatia:empathy,desconfianca:50,paciencia:50}},social:{player:{count:1,last:20},relations:{}}});
const a=make('1:a'),b=make('1:b','acolhedor',100);
for(const q of [a,b]){q.mind=npcMind(q);narrativeOf(q).daysMet=[1];}
assert.equal(npcResponseContext({known:true,danger:{},selectedContext:'personal_story'}),'danger');
assert.equal(npcResponseContext({known:true,urgentContexts:['rain']}),'weather');
assert.equal(npcResponseContext({known:true,selectedContext:'catalog_discovery'}),'discovery');
assert.equal(npcResponseContext({known:false}),'first');
const scene=npcResponseScene(a,'social','Bom dia.',20),otherScene=npcResponseScene(b,'social','Bom dia.',20);
assert.notEqual(scene.choices[0].reply,otherScene.choices[0].reply);
const initial=npcPlayerAffinity(a);
assert(resolveNpcResponse(a,scene,scene.choices[0],20).affinity>initial);
const saved={...a.narrative.playerResponse};
assert.equal(resolveNpcResponse(a,scene,scene.choices[0],21).affinity,saved.affinity);
assert.deepEqual(a.narrative.playerResponse,saved);assert(!b.narrative.playerResponse);
for(let i=1;i<=6;i++)resolveNpcResponse(a,scene,scene.choices.find(c=>c.kind==='rude'),i*1440+20);
assert(npcPlayerAffinity(a)<=-50);assert.equal(profileTrust(a),0);assert.equal(relationshipStage(a,true),'visitor');
assert.equal(playerResponseMemory(a,7*1440+30,true).kind,'choice_repair');assert.equal(playerResponseMemory(a,7*1440+31,true),null);
const repair=npcResponseScene(a,'apology','Vamos conversar com respeito.',7*1440+30);
const prev=npcPlayerAffinity(a);assert(resolveNpcResponse(a,repair,repair.choices[0],7*1440+30).affinity>prev);
const snap=snapshotIdentity(a),r=make('1:a');r.mind=npcMind(r);restoreIdentity(r,snap,7*1440+31,[r,b]);
assert.deepEqual(r.narrative.playerResponse,a.narrative.playerResponse);
assert(!validNpcResponse({...snap.playerResponse,affinity:101}));assert(!validNpcResponse({...snap.playerResponse,choice:'evil'}));assert(!validNpcResponse({...snap.playerResponse,at:999999},20));
const legacy=make('1:old');legacy.social.player.count=15;narrativeOf(legacy).daysMet=[1,2,3,4,5];
assert.equal(relationshipStage(legacy,true),'trusted_friend');
const ctx={save(){},restore(){},fillRect(){},strokeRect(){},fillText(){},measureText(t){return {width:t.length*(parseInt(this.font.match(/\d+/)?.[0]||'10')*.61)};}};
const d=new Dialog();d.touch=true;
for(const [kind,choices] of Object.entries(NPC_RESPONSES)){
 const sc=npcResponseScene(a,kind,'Uma lembrança longa sobre a vida na ilha. '.repeat(12),100);
 let calls=0;d.showChoices('Lia — Vila',sc,()=>{calls++;return true;});d.draw(ctx,256,180);
 let pages=0;
 while(d.hits.reading){assert(d.hits.box.y+d.hits.box.h<=180);assert(d.hits.next);const q=d.hits.next;d.tap(q.x+1,q.y+1);d.draw(ctx,256,180);assert(++pages<15);}
 assert.equal(d.hits.rows.length,choices.length);assert(d.hits.box.y+d.hits.box.h<=180,kind+JSON.stringify(d.hits.box));const row=d.hits.rows[0];d.tap(row.x+1,row.y+1);assert.equal(calls,1);d.draw(ctx,256,180);d.advance();assert(!d.isOpen);
}
// All 120 scenes can be seen without repeating a scene while unseen choices remain,
// even after the bounded history has dropped the earliest entries.
const v=newVeteranState(),allCtx=Object.fromEntries(scenes.filter(s=>s.category!=='companions').map(s=>[s.when,true]));const seen=new Set();
for(let i=1;i<=113;i++){
 v.encounters=i;const selected=selectVeteranDialogue(v,'root',allCtx);assert(selected);assert(!seen.has(selected.id));seen.add(selected.id);
 v.active={dialogueId:selected.id,talked:false};assert(recordVeteranChoice(v,v.active,selected,'1'));assert(validVeteranDialogueState(v));
}
assert.equal(v.dialogueHistory.length,64);assert.equal(v.dialogueSeen.length,113);
console.log('OK | respostas por contexto/voz, afinidade individual, antispam, memória, migração, telas paginadas e catálogo de 125 cenas.');
