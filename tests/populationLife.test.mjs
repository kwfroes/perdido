import assert from 'node:assert/strict';
import {Animal} from '../js/systems/fauna.js';
import {scheduleRenewal,renewWildlife,removeWildlife,adoptLegacyPredation,renewalSnapshot,restoreRenewals} from '../js/systems/ecology.js';
import {GAME_DAY as DAY,validLife} from '../js/systems/populationLife.js';
import {consumePrey,canHunt,mealProfile} from '../js/systems/predation.js';
import {capybaraStep} from '../js/systems/capybaras.js';
import {FRESH} from '../js/world/freshwater.js';
import {TERRAIN as TR,WATER_KIND as WK} from '../js/world/constants.js';
const setup=(species='capivara')=>{
 const W=400,world={W,H:W,T:32,version:9,code:'V9-E-1808-1997',terrain:new Uint8Array(W*W).fill(TR.GRASS),freshwater:new Uint8Array(W*W),waterKind:new Uint8Array(W*W)};
 const slots=[0,1,2,3,4,5,6].map((id)=>({id,species,herd:id<3?1:2,x:((id<3?30:50)+id%3)*32+16,y:32*30+22}));
 slots[6].species='teiu';slots[6].herd=null;
 const fields={dCapy:new Uint8Array(W*W),dLand:new Uint8Array(W*W)};
 const fauna={world,fields,spawnById:new Map(slots.map(s=>[s.id,s])),animals:slots.map(s=>new Animal(s,world,fields,s.id+1)),traversable:()=>true,collision:{query:()=>[]}};
 const g={world,fauna,caught:new Set(),clock:{minutes:100},fingerprint:'fp'};
 fauna.onPredation=a=>removeWildlife(g,a);
 return g;
};
const kill=(g,id)=>{const a=g.fauna.animals.find(a=>a.id===id);assert(removeWildlife(g,a));assert(!removeWildlife(g,a));return a;};
const advance=(g,id)=>{g.clock.minutes=g.ecologyRenewals.get(id);return renewWildlife(g,{absent:true});};
{
 const g=setup(),a=kill(g,0);assert.equal(g.ecologyRenewals.size,1);const at=g.ecologyRenewals.get(0);assert(at>=100+12*DAY&&at<=100+20*DAY);
 assert.equal(renewWildlife(g,{absent:true}),0);assert.equal(advance(g,0),1);
 const b=g.fauna.animals.find(a=>a.id===0);assert(b.young&&b.life.origin==='birth'&&b.hp===2&&b.sheet==='capivara_f');assert(b.def.foot[0]<a.def.foot[0]);assert(validLife(b.species,b.life));
 assert([1,2].includes(b.life.parentId));assert.equal(g.fauna.animals.length,7);
 g.clock.minutes=b.life.matureAt-1;renewWildlife(g,{absent:true});assert(b.young);
 const parent=g.fauna.animals.find(a=>a.id===b.life.parentId);Object.assign(parent,{x:b.x+96,y:b.y});
 Object.assign(b.mind.needs,{hunger:10,thirst:10,fatigue:10});b._capy={sense:100,alarm:0,wait:0,wetTime:0,peers:[parent]};
 let speed;g.fauna.step=(a,x,y,v)=>{speed=v;return 1;};
 capybaraStep(g.fauna,b,.05,0,0);assert.equal(b._capyPlan.kind,'follow');assert.equal(speed,18);
 const tile=Math.floor((b.y-1)/32)*400+Math.floor(b.x/32);g.world.terrain[tile]=TR.WATER;g.world.waterKind[tile]=WK.LAKE;g.world.freshwater[tile]=FRESH.SHALLOW;
 capybaraStep(g.fauna,b,.05,0,0);assert.equal(b.anim,'swim');assert.equal(speed,48);
 g.world.terrain[tile]=TR.GRASS;
 g.clock.minutes++;g.fauna.collision.query=()=>[{x:b.x-10,y:b.y-8,w:2,h:2}];renewWildlife(g,{absent:true});assert(b.young,'crescimento adiado por colisão');
 g.fauna.collision.query=()=>[];renewWildlife(g,{absent:true});assert(!b.young&&b.hp===4&&b.sheet==='capivara');
}
{
 const g=setup();kill(g,0);kill(g,1);kill(g,2);const count=g.fauna.animals.length;
 assert.equal(advance(g,0),1);const m=g.fauna.animals.find(a=>a.id===0);assert(!m.young&&m.life.origin==='migration');assert(g.caught.has(m.life.sourceSlot));assert.equal(g.fauna.animals.length,count);
 assert.equal(g.fauna.animals.filter(a=>a.species==='capivara'&&a.herd===2).length,2);
}
{
 const g=setup();kill(g,0);kill(g,1);kill(g,2);for(let y=0;y<400;y++)g.fauna.fields.dCapy[y*400+40]=255;
 assert.equal(advance(g,0),0);assert(!g.fauna.animals.some(a=>a.herd===1));assert(g.ecologyRenewals.get(0)>g.clock.minutes);
 const snap=renewalSnapshot(g);restoreRenewals(g,snap);assert.deepEqual(renewalSnapshot(g),snap);
}
{
 const g=setup(),prey=g.fauna.animals.find(a=>a.id===0),hunter={species:'onca',mind:{needs:{hunger:90}}};
 const m=consumePrey(g.fauna,hunter,prey,100);assert.equal(m.minutes,72*60);assert(!canHunt(hunter,101));assert(canHunt(hunter,hunter.mealUntil));assert(g.caught.has(0));assert(!g.fauna.animals.includes(prey));assert(g.ecologyRenewals.get(0)>hunter.mealUntil);
 assert(mealProfile(hunter,{species:'teiu'}).minutes<m.minutes);
 const legacy={fingerprint:'fp',animals:[{id:1,species:'capivara',returnAt:90}]};adoptLegacyPredation(g,legacy);assert.equal(g.ecologyRenewals.get(1),90);assert(g.caught.has(1));
}
{
 const g=setup('jacare');kill(g,0);assert.equal(advance(g,0),1);
 const baby=g.fauna.animals.find(a=>a.id===0);assert(baby.young&&baby.hp===3&&baby.life.matureAt-baby.life.bornAt===18*DAY);
 g.clock.minutes=baby.life.matureAt;renewWildlife(g,{absent:true});assert(!baby.young&&baby.hp===6);
}
{
 const g=setup('jacare');kill(g,0);kill(g,1);kill(g,2);for(const id of [1,2])g.ecologyRenewals.set(id,g.ecologyRenewals.get(0)+DAY);const count=g.fauna.animals.length;
 assert.equal(advance(g,0),1);const m=g.fauna.animals.find(a=>a.id===0);assert(m.life.origin==='migration'&&!m.young&&g.caught.has(m.life.sourceSlot));assert.equal(g.fauna.animals.length,count);
}
{
 const g=setup('jacare');kill(g,0);kill(g,1);kill(g,2);for(const id of [1,2])g.ecologyRenewals.set(id,g.ecologyRenewals.get(0)+DAY);for(let y=0;y<400;y++)g.fauna.fields.dCapy[y*400+40]=255;
 assert.equal(advance(g,0),0);assert.equal(g.ecologyRenewals.get(0),g.clock.minutes+6*DAY);
}
{
 const g=setup('sucuri');kill(g,0);assert.equal(advance(g,0),1);
 const baby=g.fauna.animals.find(a=>a.id===0);assert(baby.young&&baby.hp===3&&baby.life.matureAt-baby.life.bornAt===20*DAY);
 g.clock.minutes=baby.life.matureAt;renewWildlife(g,{absent:true});assert(!baby.young&&baby.hp===6);
}
{
 const g=setup('sucuri');kill(g,0);kill(g,1);kill(g,2);for(const id of [1,2])g.ecologyRenewals.set(id,g.ecologyRenewals.get(0)+DAY);const count=g.fauna.animals.length;
 assert.equal(advance(g,0),1);const m=g.fauna.animals.find(a=>a.id===0);assert(m.life.origin==='migration'&&!m.young&&g.caught.has(m.life.sourceSlot));assert.equal(g.fauna.animals.length,count);
}
{
 const g=setup('sucuri');kill(g,0);kill(g,1);kill(g,2);for(const id of [1,2])g.ecologyRenewals.set(id,g.ecologyRenewals.get(0)+DAY);for(let y=0;y<400;y++)g.fauna.fields.dCapy[y*400+40]=255;
 assert.equal(advance(g,0),0);assert.equal(g.ecologyRenewals.get(0),g.clock.minutes+8*DAY);
}
console.log('OK | nascimento, maturação, capacidade, migração real, isolamento, fila persistente, mortalidade e saciedade.');
