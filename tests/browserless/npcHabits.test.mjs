import assert from 'node:assert/strict';
import {Session} from '../../js/game/session.js';
import {dayTasks} from '../../js/systems/npcSchedule.js';
import {workJob,workSeconds,workSkillFactor} from '../../js/systems/npcWork.js';
import {validateSave} from '../../js/save/saveData.js';
process.env.CODE='V5-E-1808-1997';process.env.W='960';process.env.H='540';
const {G}=await import('./harness.mjs');
const people=G.npcs.filter(n=>n.profile);
assert(people.length>3);
const schedule=n=>Array.from({length:7},(_,i)=>dayTasks(n,i+1,n.village.places));
const before=new Map(people.map(n=>[n.id,{agenda:schedule(n),role:n.role,profileId:n.profileId}]));
assert(people.some(n=>JSON.stringify(schedule(n))!==JSON.stringify(schedule({...n,profile:null}))));
assert(people.some(n=>dayTasks(n,1,n.village.places).some(t=>{const job=workJob(n,t.place);return job&&Number.isFinite(workSeconds(job,n))&&workSkillFactor(n,job)!==1;})||workSkillFactor(n,'farm')!==1));
const raw=JSON.parse(JSON.stringify(G.serialize()));assert(validateSave(raw).ok,validateSave(raw).error);
const S=new Session({world:G.world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save:raw});
for(const n of S.npcs.filter(n=>n.profile)){
 assert.deepEqual({agenda:schedule(n),role:n.role,profileId:n.profileId},before.get(n.id));
}
assert.deepEqual(S.serialize().npcProfiles,raw.npcProfiles);
S.terminal.dispose();
console.log('OK | sessão real: diferenças individuais de agenda e trabalho, persistência e mesmas profissões após restaurar.');
