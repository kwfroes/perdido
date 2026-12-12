import assert from 'node:assert/strict';
import {generateWorld} from '../js/world/index.js';
import {parseCode} from '../js/world/seed.js';
import {regionCode} from '../js/world/regions.js';
import {placeFauna,habitatOk} from '../js/world/fauna.js';
import {ANIMALS} from '../js/data/animals.js';
import {ANIMAL_SPRITES} from '../js/data/animalSprites.js';
import {Animal} from '../js/systems/fauna.js';
import {RENEWAL_DAYS} from '../js/systems/ecology.js';
import {HAND_FOOD} from '../js/game/activeHand.js';
import {HUNT,ITEMS,ROAST} from '../js/data/items.js';
const code=regionCode('V5-E-1808-1997','O'),w=await generateWorld(parseCode(code).code),a=placeFauna(w),b=placeFauna(w);
const deer=a.animals.filter(q=>q.species==='veado_campeiro'),groups=new Map();
assert.deepEqual(a.animals,b.animals);assert.ok(deer.length>=9,deer.length);
for(const q of deer){
 assert.ok(habitatOk(w,a.fields,ANIMALS.veado_campeiro,Math.floor(q.x/32),Math.floor((q.y-1)/32)));
 const group=groups.get(q.herd)||[];group.push(q);groups.set(q.herd,group);
 const animal=new Animal(q,w,a.fields,q.id);assert.equal(animal.herd,q.herd);
 assert.equal(animal.sheet,q.sex==='male'?'veado_campeiro':'veado_campeiro_f');
 for(const anim of Object.values(animal.def.anims))for(const frame of anim.frames)assert.ok(ANIMAL_SPRITES[animal.sheet].frames.includes(frame));
}
for(const g of groups.values()){assert.ok(g.length>=3&&g.length<=5);assert.equal(g.filter(q=>q.sex==='male').length,1);for(const q of g)for(const p of g)if(q!==p)assert.ok(Math.hypot(q.x-p.x,q.y-p.y)>=34);}
assert.ok(!placeFauna(await generateWorld(parseCode('V5-E-1808-1997').code)).animals.some(a=>a.species==='veado_campeiro'));
assert.ok(HUNT.HP.veado_campeiro>=4&&RENEWAL_DAYS.veado_campeiro[0]>=12&&ITEMS.couro_cru&&ROAST.carne_veado==='veado_assado');
assert.ok(HAND_FOOD.includes('carne_veado')&&ANIMALS.cachorro_do_mato.familiar.foods.includes('carne_veado'));
console.log('OK | grupos determinísticos, macho/fêmea, espaçamento, habitat, renovação e itens',deer.length,groups.size);
