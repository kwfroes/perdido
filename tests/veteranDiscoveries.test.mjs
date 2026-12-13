import assert from 'node:assert/strict';
import {newVeteranState,validVeteranState} from '../js/systems/veteran.js';
import {planVeteranDiscovery,DISCOVERY_REWARDS,exceptionalReward,discoveryReady,DISCOVERY_CHANCE} from '../js/systems/veteranDiscoveries.js';
import {VETERAN_DIALOGUE_BY_ID as scenes,VETERAN_DIALOGUES} from '../js/data/veteranDialogues.js';
import {planVeteranResolution} from '../js/systems/veteranRelationship.js';
import {makeRelationshipSignal,stepRelationshipSignal,drawRelationshipSignal,RELATION_FACES} from '../js/ui/relationshipSignal.js';
import {ITEMS} from '../js/data/items.js';
const scene=scenes['discovery-pack'],choice=scene.choices[0],s=newVeteranState();s.encounters=2;
assert.equal(VETERAN_DIALOGUES.filter(s=>s.category==='discovery').length,16);
assert(Object.values(DISCOVERY_REWARDS).every(r=>Object.keys(r).every(k=>ITEMS[k])));
for(const affinity of [-80,-30,0,30,80]){
 let c=0,rare=0;
 for(let i=0;i<10000;i++){
  const a=planVeteranDiscovery(s,'seed-'+i,choice,50,'C',affinity,{constructionLevel:3,boatBench:true},{machado_ferro:1});
  if(a){c++;if(exceptionalReward(a.reward))rare++;}
  assert.equal(planVeteranDiscovery(s,'seed-'+i,scene.choices[2],50,'C',affinity),null);
  assert.equal(planVeteranResolution(s,'seed-'+i,choice,50,'C',{},{}).gift,null);
 }
 const expected=DISCOVERY_CHANCE[makeRelationshipSignal(affinity).tier]*10000;
 assert(Math.abs(c-expected)<150,[affinity,c,expected]);assert(affinity===80?rare>200&&rare<400:rare===0,[affinity,rare]);
}
s.dialogueHistory=[{encounter:2,dialogue:scene.id,choice:choice.id}];
s.discoveries=[{id:'veteran_2',region:'C',day:30,reward:'house'}];
assert(validVeteranState(s));s.encounters=3;
assert(!discoveryReady(s,37,80));assert(discoveryReady(s,38,80));
for(let i=0;i<500;i++){
 assert(!exceptionalReward(planVeteranDiscovery(s,'seed-'+i,choice,45,'C',80,{constructionLevel:3,boatBench:true},{machado_ferro:1})?.reward));
 assert(!exceptionalReward(planVeteranDiscovery(s,'seed-'+i,choice,80,'C',80,{}, {})?.reward));
}
const bad=structuredClone(s);bad.discoveries[0].reward='inventado';assert(!validVeteranState(bad));
const actor={};const draws=[];
const ctx={save(){},restore(){},fillRect(...p){draws.push(p)}};
for(const a of [-80,-30,0,30,80]){
 actor._relationshipSignal=makeRelationshipSignal(a);assert(RELATION_FACES[actor._relationshipSignal.tier]);draws.length=0;
 drawRelationshipSignal(ctx,actor._relationshipSignal,30,50);assert(draws.length>20);assert(draws.every(p=>p[0]>=22&&p[0]+p[2]<=38));
 stepRelationshipSignal(actor,1);assert(actor._relationshipSignal);stepRelationshipSignal(actor,.5);assert(!actor._relationshipSignal);
}
console.log('OK | 50 mil sorteios de pistas, raridade, progressão, cooldown, recusa, sem presente duplicado e cinco sinais transitórios.');
