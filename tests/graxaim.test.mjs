import assert from 'node:assert/strict';
import {generateWorld} from '../js/world/index.js';
import {parseCode} from '../js/world/seed.js';
import {regionCode} from '../js/world/regions.js';
import {placeFauna,habitatOk} from '../js/world/fauna.js';
import {ANIMALS} from '../js/data/animals.js';
import {ANIMAL_SPRITES} from '../js/data/animalSprites.js';
import {animalSenses} from '../js/engine/perception.js';
import {readPng} from './lib/png.mjs';
const root='V5-E-1808-1997',gen=code=>generateWorld(parseCode(code).code);
const w=await gen(regionCode(root,'O')),a=placeFauna(w),b=placeFauna(w);
assert.deepEqual(a.animals,b.animals);
const species='graxaim_do_campo',foxes=a.animals.filter(q=>q.species===species),old=a.animals.filter(q=>q.species!==species&&q.species!=='pinguim_magalhaes');
assert.ok(foxes.length>=3&&foxes.length<=12);assert.ok(Math.min(...foxes.map(q=>q.id))>Math.max(...old.map(q=>q.id)));
for(const q of foxes){
 assert.ok(habitatOk(w,a.fields,ANIMALS[species],Math.floor(q.x/32),Math.floor((q.y-1)/32)));
 assert.ok(foxes.every(p=>p===q||Math.hypot(p.x-q.x,p.y-q.y)>=520));
}
assert.ok(!placeFauna(await gen(root)).animals.some(q=>q.species===species));
assert.ok(!ANIMALS[species].familiar&&animalSenses({species,def:ANIMALS[species]}).hearing>=180);
const atlas=ANIMAL_SPRITES[species],png=readPng('assets/animals/graxaim_do_campo.png');
assert.equal(png.width,46*12);assert.equal(png.height,28);
const distinct=new Set();
for(let i=0;i<12;i++){const rgba=[];for(let y=0;y<28;y++)for(let x=0;x<46;x++)rgba.push(...png.at(x+i*46,y));distinct.add(rgba.join(','));}
assert.equal(distinct.size,12);for(const a of Object.values(ANIMALS[species].anims))for(const f of a.frames)assert.ok(atlas.frames.includes(f));
console.log('OK | graxains determinísticos, solitários, habitat, IDs ao fim, escala e 12 poses distintas',foxes.length);
