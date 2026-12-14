import assert from 'node:assert/strict';
import {Animal} from '../js/systems/fauna.js';
import {removeWildlife,renewWildlife,renewalSnapshot,restoreRenewals} from '../js/systems/ecology.js';
import {GAME_DAY as DAY,LIFE_PROFILES} from '../js/systems/populationLife.js';
import {TERRAIN as TR,BIOME as BI} from '../js/world/constants.js';
const W=400;
function setup(species,split=false){
 const p=LIFE_PROFILES[species],w={W,H:W,T:32,version:9,code:'V9-E-1808-1997',terrain:new Uint8Array(W*W).fill(species==='garca'?TR.SAND:TR.GRASS),biome:new Uint8Array(W*W).fill(p.crustacean?BI.MANGUE:p.arthropod?BI.CAATINGA:BI.MEADOW),cold:new Uint8Array(W*W).fill(2),objects:[]};
 const slots=Array.from({length:6},(_,id)=>({id,species,x:((id<3?30:200)+id%3*2)*32+16,y:30*32+22,...(p.mode==='perch'?{lift:20,perch:'tree_stump'}:{})}));
 if(p.mode==='perch')w.objects=slots.map(s=>({x:s.x,y:s.y-1,type:'tree_stump'}));
 if(split)for(let y=0;y<W;y++)w.terrain[y*W+120]=TR.WATER;
 const f={world:w,fields:{dOpen:new Uint8Array(W*W),dFresh:new Uint8Array(W*W),dWater:new Uint8Array(W*W),dLand:new Uint8Array(W*W)},spawnById:new Map(slots.map(s=>[s.id,s])),collision:{query:()=>[]},inRange:()=>true,traversable:()=>true,props:[]};
 f.animals=slots.map(s=>new Animal(s,w,f.fields,s.id));
 return {world:w,fauna:f,caught:new Set(),clock:{minutes:100.123456789},fingerprint:'h3'};
}
const kill=(g,i)=>assert(removeWildlife(g,g.fauna.animals.find(a=>a.id===i)));
const due=(g,i)=>{g.clock.minutes=g.ecologyRenewals.get(i);return renewWildlife(g,{absent:true});};
for(const [species,p] of Object.entries(LIFE_PROFILES).filter(([,p])=>p.bird||p.crustacean||p.arthropod)){
 const g=setup(species);kill(g,0);let n=due(g,0);
 if(p.eggDays){assert.equal(n,0);assert(g.ecologyBroods.has(0));const snap=renewalSnapshot(g);restoreRenewals(g,JSON.parse(JSON.stringify(snap)));assert.deepEqual(snap,renewalSnapshot(g));n=due(g,0);}
 assert.equal(n,1,species);const a=g.fauna.animals.find(a=>a.id===0);assert(a.young);assert.equal(g.fauna.animals.length,6);
 g.clock.minutes=a.life.matureAt;renewWildlife(g,{absent:true});assert(!a.young);
 for(const split of [false,true]){
  const m=setup(species,split);for(const id of [0,1,2])kill(m,id);
  for(const id of [1,2])m.ecologyRenewals.set(id,m.ecologyRenewals.get(0)+100*DAY);
  assert.equal(due(m,0),split?0:1,species+' migração');assert.equal(m.fauna.animals.length,3);
  if(!split){const b=m.fauna.animals.find(q=>q.id===0);assert.equal(b.life.origin,'migration');assert(m.caught.has(b.life.sourceSlot));}
 }
 const e=setup(species);for(let id=0;id<6;id++)kill(e,id);assert.equal(due(e,0),0);assert(!e.ecologyBroods?.size);assert(!e.fauna.animals.length);
 console.log('OK',species,'cria, save, migração, barreira, extinção');
}
