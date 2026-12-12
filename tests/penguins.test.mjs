import assert from 'node:assert/strict';
import {generateWorld} from '../js/world/index.js';
import {parseCode} from '../js/world/seed.js';
import {regionCode} from '../js/world/regions.js';
import {placeFauna,habitatOk} from '../js/world/fauna.js';
import {ANIMALS} from '../js/data/animals.js';
import {ANIMAL_SPRITES} from '../js/data/animalSprites.js';
import {penguinWater,penguinLand,penguinPhase,PENGUIN_SEA_TILES} from '../js/systems/penguins.js';
import {WATER_KIND as WK,TILE as T} from '../js/world/constants.js';
import {readPng} from './lib/png.mjs';
const root='V5-E-1808-1997',gen=c=>generateWorld(parseCode(c).code),w=await gen(regionCode(root,'O'));
const a=placeFauna(w),b=placeFauna(w),kind='pinguim_magalhaes',p=a.animals.filter(q=>q.species===kind),old=a.animals.filter(q=>q.species!==kind);
assert.deepEqual(a.animals,b.animals);assert.ok(p.length>=9);assert.ok(Math.min(...p.map(q=>q.id))>Math.max(...old.map(q=>q.id)));
const groups=new Map(),f={world:w,fields:a.fields};
for(const q of p){
 assert.ok(habitatOk(w,a.fields,ANIMALS[kind],Math.floor(q.x/T),Math.floor((q.y-1)/T)));
 assert.ok(penguinLand(f,q.x,q.y));assert.equal(penguinWater(f,q.x,q.y),false);
 const group=groups.get(q.herd)||[];group.push(q);groups.set(q.herd,group);
 for(const [d,phase] of [[0,'away'],[28+q.herd%4,'arrival'],[45,'visit'],[80+q.herd%4,'departure'],[100,'away'],[112+45,'visit']])assert.equal(penguinPhase(q,d*1440,0),phase);
}
for(const g of groups.values()){assert.ok(g.length>=3&&g.length<=5);for(const q of g)for(const r of g)if(q!==r)assert.ok(Math.hypot(q.x-r.x,q.y-r.y)>=22);}
for(const kind of [WK.SEA,WK.LAKE,WK.RIVER]){const i=w.waterKind.findIndex((k,j)=>k===kind&&a.fields.dLand[j]<=4&&j%w.W>0&&j%w.W<w.W-1&&j>=w.W&&j<w.W*(w.H-1));assert.ok(i>=0);const x=i%w.W*T+16,y=Math.floor(i/w.W)*T+20;assert.equal(penguinWater(f,x,y),kind===WK.SEA);assert.equal(penguinLand(f,x,y),false);}
// Faixa marinha ampliada sem abrir acesso a mar ilimitado.
for(const depth of [6,10,11]){const i=w.waterKind.findIndex((k,j)=>k===WK.SEA&&a.fields.dLand[j]===depth&&j%w.W>0&&j%w.W<w.W-1&&j>=w.W&&j<w.W*(w.H-1));assert.ok(i>=0);assert.equal(penguinWater(f,i%w.W*T+16,Math.floor(i/w.W)*T+20),depth<=PENGUIN_SEA_TILES);}
assert.ok(!placeFauna(await gen(root)).animals.some(q=>q.species===kind));
const meta=ANIMAL_SPRITES[kind],im=readPng('assets/animals/pinguim_magalhaes.png');
assert.equal(im.width,38*12);assert.equal(im.height,34);const distinct=new Set();
for(let i=0;i<12;i++){const pixels=[];for(let y=0;y<34;y++)for(let x=0;x<38;x++)pixels.push(...im.at(i*38+x,y));distinct.add(pixels.join(','));}
assert.equal(distinct.size,12);for(const anim of Object.values(ANIMALS[kind].anims))for(const fr of anim.frames)assert.ok(meta.frames.includes(fr));
console.log('OK | pinguins em grupos, costa marinha, migração escalonada, IDs e 12 poses',p.length,groups.size);
