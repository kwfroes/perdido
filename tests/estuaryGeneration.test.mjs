import assert from 'node:assert/strict';
import {generateWorld} from '../js/world/index.js';
import {placeFauna} from '../js/world/fauna.js';
import {TideField} from '../js/world/tides.js';
import {parseCode} from '../js/world/seed.js';
import {fishAt} from '../js/game/estuary.js';
import {ITEMS,ROAST,FISH} from '../js/data/items.js';
import {WorldDelta} from '../js/save/worldState.js';
import {Skills} from '../js/systems/skills.js';
const w=await generateWorld(parseCode('V4-E-1808-1997').code),f=placeFauna(w),t=new TideField(w);
const n={};for(const sp of ['uca','guaiamum','aratu']){const a=f.animals.filter(q=>q.species===sp);n[sp]=a.length;assert.ok(a.length>=4);
 for(const q of a){const i=t.index(q.x,q.y-1);assert.ok(w.mangrove[i]);if(sp==='guaiamum'){assert.equal(w.mangrove[i],2);assert.equal(t.potential(i),false);assert.ok(f.fields.dWater[i]>=3);}if(sp==='aratu')assert.ok(w.objects.some(o=>o.type.startsWith('tree_mangue_')&&Math.hypot(o.x-q.x,o.y-q.y)<30));}
}
const beds=f.props.filter(p=>p.kind==='oyster_bed');assert.ok(beds.length>=4);for(const b of beds)assert.ok(t.potential(t.index(b.x,b.y-1)));
assert.deepEqual(placeFauna(w).animals,f.animals);assert.deepEqual(placeFauna(w).props,f.props);
const legacy=await generateWorld(parseCode('V3-E-1808-1997').code),old=placeFauna(legacy);
assert.ok(!old.animals.some(q=>['uca','guaiamum','aratu'].includes(q.species))&&!old.props.some(q=>q.kind==='oyster_bed'));
for(const raw of ['carne_guaiamum','carne_aratu','ostra_crua'])assert.ok(ITEMS[ROAST[raw]].food.hunger>ITEMS[raw].food.hunger);
const i=w.brackish.findIndex(Boolean),spot={x:i%w.W*32+16,y:Math.floor(i/w.W)*32+16,kind:w.waterKind[i]};
assert.equal(fishAt({world:w,tide:{info:{stage:0}}},spot),FISH.tainha);
assert.equal(fishAt({world:w,tide:{info:{stage:2}}},spot),FISH.robalo);
const j=w.waterKind.findIndex((k,i)=>k===2&&!w.brackish[i]);assert.ok(j>=0);
assert.equal(fishAt({world:w}, {x:j%w.W*32+16,y:Math.floor(j/w.W)*32+16,kind:2}),FISH[2]);
const d=new WorldDelta({harvest:{'ostras:1:2':'7654'}});assert.equal(d.sanitize(new Set()),0);
const s=new Skills();assert.equal(s.mark('ostras').xp,25);assert.equal(new Skills(s.toJSON()).mark('ostras'),null);
console.log('OK | fauna especializada, bancos intermareais, renovação e pesca salobra determinísticas, V3 intacto:',n,beds.length);
