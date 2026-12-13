import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {loadNpcProfiles,NpcProfileRegistry,validNpcRegistry} from '../js/systems/npcProfiles.js';
import {catalogHistory,catalogSecretText,selectCatalogStory,validCatalogStory} from '../js/systems/npcStories.js';
import {npcMind,narrativeOf,snapshotIdentity,restoreIdentity} from '../js/systems/npcIdentity.js';
import {profileTrust} from '../js/systems/npcPersonality.js';
import {REGIONS,regionCode} from '../js/world/regions.js';
const start=performance.now(),catalog=await loadNpcProfiles(),root='V5-E-1808-1997';
const roles=['lider','guardiao','agricultor','pescador','cacador','artesao','curandeiro','morador'];
let reg=null;
const all=new Map(),states=[];
for(const id of ['C',...REGIONS.map(r=>r.id).filter(id=>id!=='C')]){
 const world={W:400,H:400,code:regionCode(root,id)};
 const registry=new NpcProfileRegistry(world,reg?{npcProfiles:reg,atlas:{rootCode:root,active:id}}:null,catalog);
 assert.equal(registry.root,root);assert.equal(registry.region,id);
 const locals=[];
 for(let i=0;i<100;i++){
  const n={id:'1:'+i,sex:i%2?'f':'m',role:roles[Math.floor(i/2)%roles.length],seed:i+1000,home:0,name:'Morador'};
  const p=registry.assign(n);
  if(p){assert(!all.has(p.id));all.set(p.id,id+'|'+n.id);assert(catalogHistory(n));n.mind=npcMind(n);
   n.social={relations:{},player:{count:30,last:720}};
   const r=narrativeOf(n);r.daysMet=Array.from({length:12},(_,i)=>i+1);r.storyStage=5;r.storyDay=12;
   assert(profileTrust(n)>=90);assert(selectCatalogStory(n,12*1440,{fresh:true,accepted:true,trusted:true}));
   selectCatalogStory(n,13*1440,{fresh:true,accepted:true,trusted:true});
   assert(validCatalogStory(r.catalogStory,14));locals.push({id:n.id,state:snapshotIdentity(n)});
  }
 }
 reg=registry.toJSON();assert(validNpcRegistry(reg));states.push({id,locals});
}
assert.equal(Object.keys(reg.assignments).length,900);
assert.equal(all.size,new Set(all.keys()).size);
assert(all.size>300);
for(const {id,locals} of states){
 const world={W:400,H:400,code:regionCode(root,id)};
 const offline=new NpcProfileRegistry(world,{npcProfiles:reg,atlas:{rootCode:root,active:id}},null);
 const loaded=new NpcProfileRegistry(world,{npcProfiles:reg,atlas:{rootCode:root,active:id}},catalog);
 for(const q of locals){
  const n={id:q.id,seed:1000+Number(q.id.split(':')[1]),role:q.state.originRole};
  offline.assign(n);assert.equal(n.profile,null);restoreIdentity(n,q.state,14*1440);
  assert.deepEqual(snapshotIdentity(n),q.state);
  loaded.assign(n);assert.equal(n.profileId,q.state.catalogStory.profile);assert(n.profile);
  assert.deepEqual(snapshotIdentity(n),q.state);
 }
 assert.deepEqual(offline.toJSON(),reg);assert.deepEqual(loaded.toJSON(),reg);
}
const registryBytes=Buffer.byteLength(JSON.stringify(reg)),stateBytes=Buffer.byteLength(JSON.stringify(states));
assert(registryBytes<65536);assert(stateBytes<1000000);
console.log('OK | 9 regiões / 900 moradores / '+all.size+' atribuições, reservas sem duplicatas, narrativa offline e reativação, registro '+registryBytes+' bytes, narrativas '+stateBytes+' bytes, '+Math.round(performance.now()-start)+' ms (Node).');
