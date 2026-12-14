import assert from 'node:assert/strict';
import {parseCode} from '../js/world/seed.js';
import {generateWorld} from '../js/world/index.js';
import {placeFauna} from '../js/world/fauna.js';
import {ANIMALS} from '../js/data/animals.js';
import {Animal,Fauna} from '../js/systems/fauna.js';
import {RIVER_HUNTERS,riverLand,riverWater,riverTerrain,riverFishSpot,takeRiverFish,riverHunterStep} from '../js/systems/riverHunters.js';
import {worldFingerprint} from '../js/save/worldState.js';
import {WATER_KIND as WK} from '../js/world/constants.js';
import {FRESH} from '../js/world/freshwater.js';
import {caimanPrey} from '../js/systems/caimans.js';
import {anacondaPrey} from '../js/systems/anacondas.js';
const w=await generateWorld(parseCode('V9-E-1808-1997').code),p=placeFauna(w);
assert.equal(worldFingerprint(w),'68a05008');
const defs=RIVER_HUNTERS.map(k=>ANIMALS[k]);for(const k of RIVER_HUNTERS)delete ANIMALS[k];
const before=placeFauna(w);RIVER_HUNTERS.forEach((k,i)=>ANIMALS[k]=defs[i]);
assert.deepEqual(p.animals.filter(a=>!RIVER_HUNTERS.includes(a.species)),before.animals);
assert.deepEqual(p.props,before.props);assert.deepEqual(placeFauna(w),p);
const f={world:w,fields:p.fields,collision:{query:()=>[]},minutes:100,animals:[],playerSafe:true,foodCooldown:new Map(),startFlight:Fauna.prototype.startFlight,step(a,x,y,s,dt){const d=Math.hypot(x-a.x,y-a.y),t=Math.min(1,s*dt/(d||1)),nx=a.x+(x-a.x)*t,ny=a.y+(y-a.y)*t;if(!riverTerrain(this,nx,ny))return 0;a.x=nx;a.y=ny;return d*t;}};
for(let i=0;i<w.terrain.length;i++)if(w.waterKind[i]===WK.SEA||w.brackish[i]||w.freshwater[i]&(FRESH.COLD|FRESH.RAPID))assert(!riverWater(f,i%w.W*32+16,Math.floor(i/w.W)*32+22));
for(const [k,n] of RIVER_HUNTERS.map((k,i)=>[k,[9,12,9][i]])){
 const slots=p.animals.filter(a=>a.species===k);assert.equal(slots.length,n);const groups=new Map();
 for(const s of slots){assert(riverLand(f,s.x,s.y));groups.set(s.herd,(groups.get(s.herd)||0)+1);}
 for(const count of groups.values())assert.equal(count,3);
 const a=new Animal(slots[0],w,p.fields,123);const spot=riverFishSpot(f,a);assert(spot,k);
 Object.assign(a,spot.bank);a.mind.needs.hunger=90;f.animals=[a];f.foodCooldown.clear();a._riverHunter={phase:'idle',t:0,scan:0,stuck:0};const states=new Set(),anims=new Set();
 for(let i=0;i<400;i++){riverHunterStep(f,a,.1,0,0);states.add(a.state);anims.add(a.anim);if(anims.has(k==='biguatinga'?'dry':'eat'))break;}
 assert(anims.has('eat'),k+' não comeu: '+[...anims]);assert(states.has('dive'));assert(states.has(k==='lontra'?'swim':'fly'));if(k==='biguatinga')assert(anims.has('dry'));assert(a.mind.needs.hunger<50);assert(riverLand(f,a.x,a.y));
 f.foodCooldown.clear();Object.assign(a,spot.wet);assert(takeRiverFish(f,a,spot));assert(!takeRiverFish(f,a,spot));f.minutes+=90;assert(takeRiverFish(f,a,spot));assert(!takeRiverFish(f,a,{...spot,wet:{x:0,y:0}}));
 for(const predator of [caimanPrey,anacondaPrey]){assert(predator({young:false},{species:k,young:true}));assert(!predator({young:false},{species:k,young:false}));}
 Object.assign(a,spot.bank,{state:'idle',alt:0,lift:0,flight:null,_riverHunter:{phase:'idle',t:0,scan:0,stuck:0}});f.animals=[a,{species:'jacare',x:a.x+5,y:a.y,young:false}];
 riverHunterStep(f,a,.1,0,0);assert.equal(a.mind.goal,'flee');assert.equal(a._riverHunter.phase,'escape');
 assert(a._riverHunter.target);if(k!=='lontra')assert.equal(a.state,'fly');
 f.animals=[a];
 console.log('OK',k,n,'slots, pesca, retorno, cooldown e presa juvenil');
}
const v8=await generateWorld(parseCode('V8-E-1808-1997').code);assert(!placeFauna(v8).animals.some(a=>RIVER_HUNTERS.includes(a.species)));
console.log('OK | V8 intacta, fingerprint e IDs V9 anteriores preservados.');
