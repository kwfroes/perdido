import assert from 'node:assert/strict';
import {PROFILES} from '../js/data/npcProfileCatalog.js';
import {conversationalVoice,profileMood,profileTrust,socialAffinityDelta,socialPreference,helpPreference} from '../js/systems/npcPersonality.js';
import {identityOf,identityLine,npcMind,narrativeOf,recordPlayerEncounter,snapshotIdentity,restoreIdentity} from '../js/systems/npcIdentity.js';
import {talkWithPlayer,recordAssistance} from '../js/systems/npcSocial.js';
import {biographyOf,selectPlayerDialogue} from '../js/systems/npcDialogue.js';
import {catalogHistory,catalogSecretText,selectCatalogStory,validCatalogStory} from '../js/systems/npcStories.js';

const v={name:'Vila',isle:1,residents:6,pantry:{food:20,water:20}};
const make=(profile=null)=>{const n={id:'1:0',seed:42,name:'Jaci',role:'agricultor',home:0,village:v,profile,profileId:profile?.id,state:'IDLE',x:48,y:48};n.mind=npcMind(n);return n;};
const legacy=make(),base=identityOf(legacy),other={...make(),id:'1:1',home:1};
assert.equal(conversationalVoice(legacy,base.voice),base.voice);
assert.equal(socialAffinityDelta(legacy),5);assert.equal(socialAffinityDelta(legacy,true),4);
assert.equal(socialPreference(legacy,other),0);assert.equal(helpPreference(legacy),0);
const n=make(PROFILES[0]);assert.equal(conversationalVoice(n,base.voice),'warm');
assert.equal(identityOf(n).voice,base.voice);assert.deepEqual(biographyOf(n),biographyOf(legacy));
for(const p of PROFILES){
 const x=make(p);
 assert(['reserved','warm','practical','playful'].includes(conversationalVoice(x,base.voice)));
 assert(socialAffinityDelta(x)>=3&&socialAffinityDelta(x)<=7);
 assert(socialAffinityDelta(x,true)>=2&&socialAffinityDelta(x,true)<=6);
 assert(Math.abs(helpPreference(x))<=8);
 assert(catalogHistory(x)&&!catalogHistory(x).includes(p.identidade.nome));
}
for(const k of ['hunger','thirst','fatigue'])n.mind.needs[k]=10;
assert.equal(profileMood(n,100),'cheerful');n.mind.needs.thirst=72;assert.equal(profileMood(n,100),'strained');n.mind.needs.thirst=10;
recordAssistance(other,n,100);assert.equal(profileMood(n,110),'grateful');assert.equal(profileMood(n,221),'cheerful');
assert.notEqual(profileMood(legacy,100),'cheerful');
const g={clock:{minutes:720},world:null};
const intro=selectPlayerDialogue(g,n,{known:false,encounter:{fresh:true,count:1}});assert(intro.includes(n.name));
const firstLine=narrativeOf(n).recent.at(-1);
assert(firstLine.includes('warm')||firstLine.includes('any'));
console.log('OK | 1000 perfis: voz contextual, identidade/biografia original, humor por necessidade e ajuda real, vínculos limitados.');

for(let day=1;day<=12;day++){
 const t=(day-1)*1440+720;
 const e=talkWithPlayer(n,t);recordPlayerEncounter(n,t,e);
 const old=profileTrust(n);
 const spam=talkWithPlayer(n,t+1);recordPlayerEncounter(n,t+1,spam);
 assert.equal(profileTrust(n),old);
}
assert(profileTrust(n)>=90);
n.narrative.storyStage=5;n.narrative.storyDay=12;
const time=12*1440+720;
assert.equal(selectCatalogStory(n,time,{fresh:false,accepted:true,trusted:true}),null);
assert.equal(selectCatalogStory(n,time,{fresh:true,accepted:false,trusted:false}),null);
assert.equal(selectCatalogStory(n,time,{fresh:true,accepted:true,trusted:true}).id,n.profileId+'_history');
assert.equal(selectCatalogStory(n,time+60,{fresh:true,accepted:true,trusted:true}),null);
assert.equal(selectCatalogStory(n,time+1440,{fresh:true,accepted:true,trusted:false}),null);
const secret=selectCatalogStory(n,time+1440,{fresh:true,accepted:true,trusted:true});assert(secret&&secret.text.includes('Prometi'));assert.equal(secret.id,n.profile.segredos[0].id);
assert.equal(selectCatalogStory(n,time+2880,{fresh:true,accepted:true,trusted:true}),null);
const saved=snapshotIdentity(n),restored=make(n.profile);
restoreIdentity(restored,saved,time+1440,[other]);
assert.deepEqual(snapshotIdentity(restored),saved);
assert(!validCatalogStory({...saved.catalogStory,secrets:['npc_99999_s01']}));
assert(!validCatalogStory({...saved.catalogStory,secrets:[secret.id,secret.id]}));
assert(!validCatalogStory({...saved.catalogStory,day:100},15));
let supported=0,reserved=0;
for(const p of PROFILES)for(const s of p.segredos){
 const text=catalogSecretText({profile:p,profileId:p.id},s);
 if(text){supported++;assert.equal(s.alvo,null);assert(!text.includes('{'));}else reserved++;
}
assert.equal(supported,466);assert.equal(reserved,452);
console.log('OK | confiança sem spam, capítulos únicos/dia, 1000 histórias e 466 segredos pessoais, 452 reservados, persistência e rejeição de IDs.');
