import assert from 'node:assert/strict';
import {generateWorld} from '../js/world/index.js';
import {parseCode} from '../js/world/seed.js';
import {regionCode} from '../js/world/regions.js';
import {placeFauna,habitatOk} from '../js/world/fauna.js';
import {objectId,worldFingerprint} from '../js/save/worldState.js';
import {ANIMALS} from '../js/data/animals.js';
import {ANIMAL_SPRITES} from '../js/data/animalSprites.js';
import {FISH,HUNT} from '../js/data/items.js';
import {fishAt} from '../js/game/estuary.js';
import {WATER_KIND as WK} from '../js/world/constants.js';
import {animalSenses} from '../js/engine/perception.js';
import fs from 'node:fs';
const gen=c=>generateWorld(parseCode(c).code),root='V5-E-1808-1997',cold=await gen(regionCode(root,'O'));
const a=placeFauna(cold),b=placeFauna(cold);
assert.deepEqual(a.animals,b.animals);
const birds=a.animals.filter(x=>x.species==='gralha_azul'),trees=cold.objects.filter(o=>/^tree_araucaria(?!_young)/.test(cold.coldFlora[objectId(o)]||''));
assert.ok(birds.length>=8,birds.length);
assert.equal(new Set(a.animals.map(x=>x.id)).size,a.animals.length);
assert.ok(Math.min(...birds.map(x=>x.id))>Math.max(...a.animals.filter(x=>!['gralha_azul','veado_campeiro','graxaim_do_campo','pinguim_magalhaes'].includes(x.species)).map(x=>x.id)));
for(const x of birds){assert.ok(habitatOk(cold,a.fields,ANIMALS.gralha_azul,Math.floor(x.x/32),Math.floor((x.y-1)/32)));assert.ok(trees.some(t=>Math.hypot(x.x-t.x,x.y-t.y)<100));}
assert.ok(!placeFauna(await gen(root)).animals.some(x=>x.species==='gralha_azul'));
function spot(w,k){const i=w.waterKind.findIndex((x,i)=>x===k&&!w.brackish?.[i]);assert.ok(i>=0);return {kind:k,x:i%w.W*32+16,y:Math.floor(i/w.W)*32+16};}
const g={world:cold};assert.equal(fishAt(g,spot(cold,WK.RIVER)),FISH.truta);assert.equal(fishAt(g,spot(cold,WK.SEA)),FISH[WK.SEA]);
const warm=await gen(root);assert.equal(fishAt({world:warm},spot(warm,WK.RIVER)),FISH[WK.RIVER]);
for(const a of Object.values(ANIMALS.gralha_azul.anims))for(const f of a.frames)assert.ok(ANIMAL_SPRITES.gralha_azul.frames.includes(f));
assert.ok(HUNT.BIRDS.gralha_azul&&animalSenses({species:'gralha_azul',def:ANIMALS.gralha_azul}).hearing>100);
for(const [path,width,height] of [['assets/animals/gralha_azul.png',360,28],['assets/fish/peixe_truta.png',42,18]]){const bytes=fs.readFileSync(path);assert.equal(bytes.readUInt32BE(16),width);assert.equal(bytes.readUInt32BE(20),height);}
console.log('OK | gralhas em bandos junto às araucárias, IDs estáveis, truta restrita à água doce fria, sprites',birds.length,worldFingerprint(cold));
