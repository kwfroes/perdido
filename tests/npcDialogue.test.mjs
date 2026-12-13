import assert from 'node:assert/strict';
import {NPC_DIALOGUES} from '../js/data/npcDialogueCatalog.js';
import {matchesConditions,biographyProfile,biographyOf,selectPlayerDialogue,selectSocialDialogue,contextFor} from '../js/systems/npcDialogue.js';
import {identityOf,npcMind,narrativeOf,snapshotIdentity,restoreIdentity,recordPlayerEncounter} from '../js/systems/npcIdentity.js';
import {talkWithPlayer} from '../js/systems/npcSocial.js';
import {clockInfo} from '../js/data/calendar.js';
const counts=NPC_DIALOGUES.reduce((a,r)=>(a[r.lot]=(a[r.lot]||0)+1,a),{});
assert.deepEqual(counts,{1:40,2:80,3:88,4:120,5:240,6:360,7:360,8:360});
assert.equal(new Set(NPC_DIALOGUES.map(r=>r.id)).size,1648);
assert.equal(NPC_DIALOGUES.filter(r=>r.reply).length,120);
assert.ok(!matchesConditions({when:{memory_event:'made_up'}},{}));
assert.ok(!matchesConditions({when:{known:false}},{}));
assert.ok(matchesConditions({when:{weather:['rain','windy']}},{weather:['windy','cold']}));
assert.ok(!matchesConditions({when:{threat:'jiboia'},review:{threat_landmark_confirmed:true}},{threat:'jiboia'}));
const village={name:'Vila',isle:1,residents:10,pantry:{food:20,water:20}};
const make=(seed,role='agricultor')=>{const n={id:'1:'+seed,seed,role,village,name:'Jaci',x:48,y:48,state:'IDLE',task:{type:'social'},_socialReady:true};n.mind=npcMind(n);return n;};
const g={clock:{minutes:720,get info(){return clockInfo(this.minutes);}},world:{W:4,H:4,zone:new Uint8Array(16)},weather:{now:{state:'clear',windStrength:.25},raining:false}};
const ids=new Set();
for(let k=0;k<100;k++)for(const role of ['lider','agricultor','pescador','cacador','artesao','guardiao','morador']){
 const n=make(k,role),b=biographyProfile(n);assert.ok(b.story);ids.add(b.story);
 const lines=NPC_DIALOGUES.filter(r=>r.when?.biography_fact===b.story&&r.when.story_stage);
 assert.deepEqual(lines.map(r=>r.when.story_stage),[1,2,3,4,5]);
 assert.ok(lines.every(r=>r.voice===identityOf(n).voice&&r.role===role));
 n.role='morador';assert.deepEqual(b,biographyProfile(n));
}
assert.equal(ids.size,70);
const n=make(18),profile=biographyOf(n);
function talk(now,{urgentContexts=[],danger=null}={}){
 g.clock.minutes=now;const previousContact=n.social?.player?.last??null;
 const encounter=talkWithPlayer(n,now),known=encounter.known;
 recordPlayerEncounter(n,now,{known,fresh:encounter.fresh});
 return selectPlayerDialogue(g,n,{known,encounter,previousContact,danger,urgentContexts});
}
assert.ok(talk(720).includes(n.name));
const returns=new Set();for(let i=0;i<7;i++)returns.add(talk(721+i));assert.equal(returns.size,7);
assert.equal(narrativeOf(n).storyStage,undefined);
talk(800);const s1=talk(2160);assert.equal(n.narrative.storyStage,1);
assert.equal(s1,NPC_DIALOGUES.find(r=>r.when?.biography_fact===profile.story&&r.when.story_stage===1).text);
talk(2240);assert.equal(n.narrative.storyStage,1);
const old=snapshotIdentity(n);talk(3600,{danger:{kind:'onca',sense:'vision'}});assert.equal(n.narrative.storyStage,1);
talk(3680);assert.equal(n.narrative.storyStage,2);
talk(5040);assert.equal(n.narrative.storyStage,3);
talk(5120);assert.equal(n.narrative.storyStage,3);
talk(6480);assert.equal(n.narrative.storyStage,4);
talk(7920);assert.equal(n.narrative.storyStage,5);
const raw=snapshotIdentity(n),restored=make(18);restoreIdentity(restored,raw,7920);
assert.deepEqual(snapshotIdentity(restored),raw);assert.deepEqual(biographyOf(restored),profile);
assert.equal(old.storyStage,1);
const danger={kind:'cascavel',sense:'hearing'};
const env=contextFor(g,n,{known:true,danger});assert.equal(env.threat_source,undefined);assert.equal(env.threat_active,true);
assert.equal(contextFor(g,n,{known:true,danger:{kind:'cascavel',sense:'report'}}).threat_source,'reported');
assert.equal(contextFor(g,n,{known:true,danger:{kind:'cascavel',sense:'vision'}}).threat_source,'witnessed');
// A real pair with a compatible voice may converse; unrelated role and false event cannot.
let pair=null;
for(let i=0;i<100&&!pair;i++){
 const a=make(i,'agricultor'),b=make(i+100,'pescador');
 const d=selectSocialDialogue(g,{a,b});if(d){pair=d;assert.ok([a,b].includes(d.a));assert.ok([a,b].includes(d.b));assert.notEqual(d.a,d.b);assert.ok(a.narrative.recent.includes(d.id)&&b.narrative.recent.includes(d.id));}
}
assert.ok(pair);
console.log('OK | 1648 entradas, 70 histórias, 120 pares; voz, papel, fatos, sequência, dias, ameaça, save e condições fechadas.');

// Ambient dialogue is tied to an active, visible encounter; no fictional pairs.
const {NpcMixin}=await import('../js/game/npcs.js');
const {CollisionWorld}=await import('../js/engine/collision.js');
const {AgentPhysics}=await import('../js/engine/agentPhysics.js');
const {stepSocial}=await import('../js/systems/npcSocial.js');
const collision=new CollisionWorld(256,256),physics=new AgentPhysics(collision);
let witnessed=false;
for(let i=0;i<80&&!witnessed;i++){
 const a=make(200+i,'agricultor'),b=make(400+i,'pescador');
 a.x=80;b.x=110;a.y=b.y=80;physics.set(a,16,10,'npc');physics.set(b,16,10,'npc');
 const actual=stepSocial([a,b],physics,0,g.clock.minutes);
 assert.equal(actual.length,1);
 const scene={...g,player:{x:96,y:115},time:10,collision,_socialPairs:actual};
 NpcMixin.prototype.npcAmbientSpeech.call(scene,physics,g.clock.minutes);
 if(scene._ambientPair){
  assert.equal(scene._ambientPair,actual[0]);assert.ok(scene._ambientPair.dialogue.reply);
  const drawn=[];const ctx={save(){},restore(){},fillRect(){},strokeRect(){},measureText:s=>({width:s.length*5}),fillText:s=>drawn.push(s)};
  NpcMixin.prototype.drawNpcConversation.call(scene,ctx,0,0,256,256);assert.ok(drawn.length>=2);
  scene._socialPairs=[];NpcMixin.prototype.npcAmbientSpeech.call(scene,physics,g.clock.minutes);assert.equal(scene._ambientPair,null);
  witnessed=true;
 }
 physics.remove(a);physics.remove(b);
}
assert.ok(witnessed);
console.log('OK | conversa ambiente: encontro real, texto de ambos e fim quando o par se separa.');
