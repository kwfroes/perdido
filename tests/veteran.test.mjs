import assert from 'node:assert/strict';
import {newVeteranState,evaluateVeteranDay,veteranRoll,validVeteranState,endVeteran,veteranVisible,veteranObserved,VETERAN_RULES} from '../js/systems/veteran.js';
const s=newVeteranState(),key='V5-E-1808-1997';
assert(validVeteranState(s));assert(!evaluateVeteranDay(s,key,1));assert.equal(s.lastEvaluatedDay,null);
let count=0;
for(let i=3;i<10003;i++){const state=newVeteranState(),hit=evaluateVeteranDay(state,key,i);assert.equal(hit,veteranRoll(key,i)<.12);count+=Number(hit);assert(!evaluateVeteranDay(state,key,i));assert.equal(state.pendingDay,hit?i:null);}
assert(count>1000&&count<1400,count);
const a={x:500,y:500},view={x:0,y:0,w:480,h:460};
assert(veteranVisible(a,view));assert(veteranObserved(a,{x:0,y:0,w:100,h:100},{x:340,y:500}));assert(!veteranObserved(a,{x:0,y:0,w:100,h:100},{x:0,y:0}));
s.active=a;assert(endVeteran(s,9));assert.equal(s.nextEligibleDay,14);assert(!endVeteran(s,10));assert(!evaluateVeteranDay(s,key,13));
assert(!validVeteranState({...s,nextEligibleDay:-1}));
console.log('OK | 10 mil avaliações determinísticas, intervalo, visibilidade, distância e validação.');
