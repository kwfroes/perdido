import assert from 'node:assert/strict';
import {createIdentity,identityOf,npcMind,narrativeOf,snapshotIdentity,restoreIdentity,recordIdentityEvent,recordPlayerEncounter,rememberDialogue,identityLine,relationshipStage,VOICES,FACT_IDS,IDENTITY_LIMITS} from '../js/systems/npcIdentity.js';
import {talkWithPlayer,recordAssistance} from '../js/systems/npcSocial.js';
const village={isle:1},make=(seed,role='agricultor')=>({id:'1:'+seed,seed,role,village,name:'Jaci',sex:'f',home:1});
const voices=new Set(),facts=new Set();
for(let seed=0;seed<100;seed++){
 const n=make(seed),i=identityOf(n);
 assert.deepEqual(i,createIdentity(n));
 assert.equal(i.voice,createIdentity({...n,role:'pescador',sex:'m',village:{povo:'ribeirinho'}}).voice);
 assert.ok(i.facts.every(f=>FACT_IDS.includes(f)));
 assert.ok(i.facts.length===2&&i.facts[0]!==i.facts[1]);
 assert.deepEqual(npcMind(n).traits,i.traits);
 assert.ok(Object.values(i.traits).every(t=>t>=0&&t<=1));
 voices.add(i.voice);for(const f of i.facts)facts.add(f);
}
assert.equal(voices.size,4);assert.ok(facts.size>=12);
const a=make(17),b=make(18,'pescador');a.mind=npcMind(a);b.mind=npcMind(b);
const initial=identityOf(a),line=identityLine(a,{known:false,now:0});
assert.ok(line.includes(a.name));
a.role='morador';assert.equal(identityOf(a),initial);assert.equal(initial.originRole,'agricultor');
let r=talkWithPlayer(a,10);recordPlayerEncounter(a,10,r);
assert.equal(narrativeOf(a).firstMetAt,10);
assert.equal(relationshipStage(a),'visitor');
r=talkWithPlayer(a,11);recordPlayerEncounter(a,11,r);assert.equal(narrativeOf(a).events.length,1);
for(let t=70;t<=190;t+=60){r=talkWithPlayer(a,t);recordPlayerEncounter(a,t,r);}
assert.equal(relationshipStage(a),'visitor'); // repetir no mesmo dia não gera amizade
r=talkWithPlayer(a,1450);recordPlayerEncounter(a,1450,r);assert.equal(relationshipStage(a),'accepted');
const said=new Set();
for(let i=0;i<7;i++)said.add(identityLine(a,{known:true,encounter:{fresh:false,count:4},now:1460+i}));
assert.equal(said.size,7);
recordAssistance(a,b,1500);assert.equal(narrativeOf(a).events.at(-1).kind,'help_given');assert.equal(narrativeOf(b).events.at(-1).kind,'help_received');
for(let i=0;i<20;i++){recordIdentityEvent(a,'player_returned',1600+i*2);rememberDialogue(a,'line_'+i);}
assert.equal(narrativeOf(a).events.length,IDENTITY_LIMITS.events);assert.equal(narrativeOf(a).recent.length,IDENTITY_LIMITS.recent);
const raw=JSON.parse(JSON.stringify(snapshotIdentity(a)));
const restored=make(17);identityOf(restored);restored.role='morador';restored.mind=npcMind(restored);
restoreIdentity(restored,raw,1700,[restored,b]);
assert.deepEqual(restored.identity,initial);assert.deepEqual(snapshotIdentity(restored),raw);
const migrant={...make(32,'pescador'),id:'1:m3',migrantSerial:3};
const migrated=identityOf(migrant);migrant.role='morador';
const migrantData=snapshotIdentity(migrant);
const migrantRestore={...make(32,'morador'),id:'1:m3',migrantSerial:3};
restoreIdentity(migrantRestore,migrantData,500,[]);
assert.deepEqual(migrantRestore.identity,migrated);
const invalid=JSON.parse(JSON.stringify(raw));invalid.firstMetAt=9999;invalid.events=[{kind:'npc_encounter',at:12,other:'2:99'},{kind:'player_returned',at:501},{kind:'unknown',at:10}];invalid.recent=['x','x','<script>'];
restoreIdentity(restored,invalid,500,[restored,b]);assert.equal(narrativeOf(restored).firstMetAt,null);assert.deepEqual(narrativeOf(restored).events,[]);assert.deepEqual(narrativeOf(restored).recent,['x']);
const old=make(21);restoreIdentity(old,undefined,1000,[]);assert.ok(identityOf(old));assert.equal(narrativeOf(old).firstMetAt,null);
console.log('OK | 100 identidades, quatro vozes independentes do ofício, fatos, memória, reconhecimento, rotação, migração, mudança de papel e validação.');
