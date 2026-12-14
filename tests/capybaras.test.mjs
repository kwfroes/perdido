import assert from 'node:assert/strict';
import {parseCode} from '../js/world/seed.js';
import {generateWorld} from '../js/world/index.js';
import {regionCode,REGIONS} from '../js/world/regions.js';
import {placeFauna,faunaFields,habitatOk} from '../js/world/fauna.js';
import {bigCatPrey} from '../js/systems/bigCats.js';
import {ANIMALS} from '../js/data/animals.js';
import {FRESH} from '../js/world/freshwater.js';
import {capybaraWater,capybaraLand} from '../js/systems/capybaras.js';
import {worldFingerprint} from '../js/save/worldState.js';
import {WATER_KIND as WK} from '../js/world/constants.js';
for(const k of ['lontra','martim_pescador','biguatinga'])delete ANIMALS[k];
const root='V9-E-1808-1997',def=ANIMALS.capivara;delete ANIMALS.jacare;delete ANIMALS.sucuri;
assert(bigCatPrey({species:'onca'},{species:'capivara'}));assert(!bigCatPrey({species:'sucuarana'},{species:'capivara'}));
let total=0,cold=0;
for(const code of [...REGIONS.map(r=>regionCode(root,r.id)),'V8-E-1808-1997']){
 const w=await generateWorld(parseCode(code).code),f=placeFauna(w),fields=faunaFields(w),ctx={world:w,fields};
 delete ANIMALS.capivara;const original=placeFauna(w);ANIMALS.capivara=def;
 const caps=f.animals.filter(a=>a.species==='capivara');
 assert.deepEqual(f.animals.filter(a=>a.species!=='capivara'),original.animals);
 assert.deepEqual(f.props,original.props);
 if(w.version===8||w.coldInfo?.land){assert.equal(caps.length,0);if(w.coldInfo?.land)cold++;}
 const herds=new Map();
 for(const a of caps){
  const x=Math.floor(a.x/32),y=Math.floor((a.y-1)/32),i=y*w.W+x;
  assert(habitatOk(w,fields,def,x,y));assert(w.freshwater[i]&FRESH.BANK);assert(capybaraLand(ctx,a.x,a.y));assert(!w.reserved[i]);
  assert(a.id>=(original.animals.at(-1)?.id??-1)+1);herds.set(a.herd,(herds.get(a.herd)||0)+1);
 }
 for(const n of herds.values())assert(n>=3&&n<=5);
 assert(herds.size<=6);
 if(code===root){assert(caps.length>0);assert.equal(worldFingerprint(w),'68a05008');assert.deepEqual(placeFauna(w),f);}
 if(w.freshwater){let wet=0,forbidden=0;for(let i=0;i<w.terrain.length;i++){
  const k=w.waterKind[i],h=w.freshwater[i],x=(i%w.W)*32+16,y=Math.floor(i/w.W)*32+22;
  if(k===WK.SEA||w.brackish[i]||(h&(FRESH.COLD|FRESH.RAPID))){assert(!capybaraWater(ctx,x,y));forbidden++;}
  else if(capybaraWater(ctx,x,y))wet++;
 }assert(forbidden>0);if(caps.length)assert(wet>0);}
 total+=caps.length;console.log(code,'capivaras',caps.length,'grupos',herds.size);
}
assert(total>0);console.log('OK | roster anterior, IDs, habitat, grupos, determinismo, V8 e regiões frias:',{total,cold});
