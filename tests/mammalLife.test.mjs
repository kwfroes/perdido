import assert from 'node:assert/strict';
import {Animal,Fauna} from '../js/systems/fauna.js';
import {removeWildlife,renewWildlife,renewalSnapshot,restoreRenewals} from '../js/systems/ecology.js';
import {GAME_DAY as DAY,LIFE_PROFILES,validLife} from '../js/systems/populationLife.js';
import {TERRAIN as TR,BIOME as BI} from '../js/world/constants.js';
import {juvenileMammalStep} from '../js/systems/juvenileMammals.js';
import {canBond,restoreCompanion} from '../js/systems/companions.js';
import {ANIMALS} from '../js/data/animals.js';
function setup(species){
 const W=400,N=W*W,p=LIFE_PROFILES[species],base=ANIMALS[species],bi=species==='sarue'||species==='tatu_bola'?BI.CAATINGA:species==='gato'?BI.FOREST:BI.MEADOW;
 const world={W,H:W,T:32,version:9,code:'V9-E-1808-1997',terrain:new Uint8Array(N).fill(TR.GRASS),biome:new Uint8Array(N).fill(bi),cold:new Uint8Array(N).fill(2),baseBiome:new Uint8Array(N).fill(BI.MEADOW),objects:[]};
 const slots=Array.from({length:6},(_,id)=>({id,species,herd:p.mode==='herd'?(id<3?1:2):null,sex:p.mode==='herd'?(id%3===0?'male':'female'):null,x:((id<3?30:200)+id%3*2)*32+16,y:30*32+22,...(p.mode==='perch'?{lift:50,hang:true,perch:'tree_dead'}:{})}));
 if(p.mode==='perch')world.objects=slots.map(s=>({x:s.x,y:s.y-1,type:'tree_dead'}));
 const fields={dOpen:new Uint8Array(N),dFresh:new Uint8Array(N),dWater:new Uint8Array(N),dLand:new Uint8Array(N)};
 const fauna={world,fields,spawnById:new Map(slots.map(s=>[s.id,s])),animals:slots.map(s=>new Animal(s,world,fields,s.id+10)),traversable:()=>true,collision:{query:()=>[]},inRange:()=>true};
 return {world,fauna,caught:new Set(),clock:{minutes:100},fingerprint:'mammals'};
}
const kill=(g,id)=>{const q=g.fauna.animals.find(a=>a.id===id);assert(removeWildlife(g,q));assert(!removeWildlife(g,q));};
const advance=(g,id,absent=true)=>{g.clock.minutes=g.ecologyRenewals.get(id);return renewWildlife(g,{absent});};
for(const [k,p] of Object.entries(LIFE_PROFILES).filter(([,p])=>p.mode&&!p.reptile&&!p.bird&&!p.crustacean&&!p.arthropod)){
 const g=setup(k);const dead=g.fauna.animals.find(q=>q.id===(k==='veado_campeiro'?2:0)),id=dead.id;kill(g,id);
 g.camera={x:0,y:0};g.renderer={width:100,height:100};assert.equal(advance(g,id,false),0);
 assert.equal(advance(g,id),1,k);const a=g.fauna.animals.find(q=>q.id===id);
 assert(a.young&&a.renderScale===p.scale&&a.sheet===dead.sheet&&a.hp===p.juvenileHP&&validLife(k,a.life));assert.equal(g.fauna.animals.length,6);
 assert(a.def.foot[0]<=dead.def.foot[0]);assert.equal(a.life.matureAt-a.life.bornAt,p.maturityDays*DAY);
 if(p.dependent){
  const parent=g.fauna.animals.find(q=>q.id===a.life.parentId);Object.assign(parent,{x:a.x+65,y:a.y});g.fauna.playerSafe=true;g.fauna.minutes=g.clock.minutes;let moved=false;g.fauna.step=()=>{moved=true;return 1;};assert(juvenileMammalStep(g.fauna,a,.1,0,0,true));assert(moved&&a.state==='walk');
  if(a.def.familiar){a.familiarity={trust:100};assert(!canBond(g.fauna,a,{calm:true,player:{x:a.x+20,y:a.y}}));assert(!restoreCompanion(a,{bonded:true},g.world));}
 }
 g.clock.minutes=a.life.matureAt-1;renewWildlife(g,{absent:true});assert(a.young);
 g.clock.minutes++;renewWildlife(g,{absent:true});assert(!a.young&&a.renderScale===1&&a.hp===p.adultHP&&a.sheet===dead.sheet);
 const m=setup(k);for(const id of [0,1,2])kill(m,id);
 for(const id of [1,2])m.ecologyRenewals.set(id,m.ecologyRenewals.get(0)+DAY);
 const n=m.fauna.animals.length;assert.equal(advance(m,0),1,k+' migration');
 const v=m.fauna.animals.find(q=>q.id===0);assert(v.life.origin==='migration'&&!v.young&&m.caught.has(v.life.sourceSlot));assert.equal(m.fauna.animals.length,n);
 const x=setup(k);for(const id of [0,1,2])kill(x,id);for(const id of [1,2])x.ecologyRenewals.set(id,x.ecologyRenewals.get(0)+DAY);
 for(let y=0;y<400;y++)x.world.terrain[y*400+120]=TR.WATER;
 assert.equal(advance(x,0),0,k+' ocean barrier');assert(!x.fauna.animals.some(q=>q.id<3));assert(x.ecologyRenewals.get(0)>x.clock.minutes);const s=renewalSnapshot(x);restoreRenewals(x,s);assert.deepEqual(s,renewalSnapshot(x));
 const empty=setup(k);for(let id=0;id<6;id++)kill(empty,id);assert.equal(advance(empty,0),0,k+' extinct');
 console.log('OK',k,'nascimento, maturação, migração, barreira, extinção');
}
const deer=setup('veado_campeiro');kill(deer,0); // duas fêmeas, não há par.
assert.equal(advance(deer,0),1);assert.equal(deer.fauna.animals.find(q=>q.id===0).life.origin,'migration');
const bat=setup('morcego');kill(bat,0);bat.world.objects=bat.world.objects.filter(o=>Math.abs(o.x-bat.fauna.spawnById.get(0).x)>75);
assert.equal(advance(bat,0),0,'poleiro removido');
console.log('OK | pares de sexos definidos, proteção de poleiros e companheiros.');
