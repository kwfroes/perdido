import assert from 'node:assert/strict';
import {generateWorld} from '../js/world/index.js';
import {placeFauna} from '../js/world/fauna.js';
import {TideField} from '../js/world/tides.js';
import {crabStep} from '../js/systems/crabs.js';
import {Skills} from '../js/systems/skills.js';
import {ROAST,ITEMS} from '../js/data/items.js';
import {parseCode} from '../js/world/seed.js';
const w=await generateWorld(parseCode('V4-E-1808-1997').code),f=placeFauna(w),crabs=f.animals.filter(a=>a.species==='uca');
assert.ok(crabs.length>=8&&crabs.length<=64);
const b=f.props.filter(p=>p.kind==='uca_burrow');assert.equal(b.length,crabs.length);
for(const c of crabs){assert.equal(w.mangrove[Math.floor((c.y-1)/32)*w.W+Math.floor(c.x/32)],1);assert.ok(b.some(p=>p.animalId===c.id&&p.x===c.x&&p.y===c.y));}
assert.deepEqual(placeFauna(w).animals, f.animals);
const legacy=await generateWorld(parseCode('V3-E-1808-1997').code);assert.ok(!placeFauna(legacy).animals.some(a=>a.species==='uca'));
const t=new TideField(w,w.code,0);assert.ok(t.active);
assert.equal(ROAST.carne_uca,'uca_assado');assert.ok(ITEMS.uca_assado.food.hunger>ITEMS.carne_uca.food.hunger);
const s=new Skills();assert.equal(s.mark('uca').xp,20);assert.equal(s.mark('uca'),null);assert.equal(new Skills(s.toJSON()).mark('uca'),null);
console.log('OK | uçás determinísticos, tocas vinculadas, V3 intacto, alimento e conquista persistente:',crabs.length);
