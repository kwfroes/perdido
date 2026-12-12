import assert from 'node:assert/strict';
import {parseCode,GENERATOR_VERSION} from '../js/world/seed.js';
import {regionCode,REGIONS} from '../js/world/regions.js';
import {regionProfile} from '../js/world/regionProfiles.js';
import {generateWorld} from '../js/world/index.js';
import {COLD,ZONE,BIOME,TERRAIN as TR} from '../js/world/constants.js';
import {chartCell,RegionAtlas,validateAtlas} from '../js/save/regionState.js';
import {worldFingerprint} from '../js/save/worldState.js';
import {placeFauna} from '../js/world/fauna.js';
import {TideField} from '../js/world/tides.js';
const root='V5-E-1808-1997',gen=s=>generateWorld(parseCode(s).code);
assert.equal(GENERATOR_VERSION,5);
for(const seed of [root,'V5-E-CAMPOS','V5-E-TESTE-2']){
 const cold=REGIONS.filter(r=>regionProfile(seed,r.id).dominant==='gelo');
 assert.equal(cold.length,3);assert.ok(cold.some(r=>Math.abs(r.x)+Math.abs(r.y)===1));
 for(const r of REGIONS)assert.equal(regionCode(seed,r.id).endsWith('-F'),cold.includes(r));
}
const code=regionCode(root,'O'),w=await gen(code),copy=await gen(code),base=await gen(code.replace(/^V5-/,'V2-'));
assert.equal(w.code,code);assert.equal(w.version,5);
assert.deepEqual(w.cold,copy.cold);assert.deepEqual(w.coldAltitude,copy.coldAltitude);assert.deepEqual(w.objects,copy.objects);
assert.equal(worldFingerprint(w),worldFingerprint(copy));assert.deepEqual(w.terrain,base.terrain);assert.deepEqual(w.waterKind,base.waterKind);assert.deepEqual(w.reserved,base.reserved);
for(const k of ['coast','field','frost','snow'])assert.ok(w.coldInfo[k]>100,k);
assert.ok(w.coldInfo.snow/w.coldInfo.land<.25);assert.ok(w.coldInfo.field>w.coldInfo.snow);assert.equal(w.mangroveInfo.land,0);assert.ok(!new TideField(w).active);
for(let i=0;i<w.cold.length;i++){if(w.terrain[i]===TR.WATER){assert.equal(w.cold[i],0);continue;}assert.equal(w.zone[i],ZONE.FRIO);assert.equal(w.biome[i],[0,BIOME.COSTA_FRIA,BIOME.CAMPO_FRIO,BIOME.GEADA,BIOME.NEVE][w.cold[i]]);}
assert.ok(w.objects.some(o=>o.type.startsWith('tree_')));assert.ok(!w.objects.some(o=>/^(coco_|banana_|siri_|hive_)/.test(o.type)));
const animals=placeFauna(w).animals;assert.ok(animals.every(a=>['garca','coruja','gralha_azul','veado_campeiro','graxaim_do_campo','pinguim_magalhaes'].includes(a.species)));
const atlas=new RegionAtlas(w,null,0);const colors=new Set();for(let y=0;y<100;y++)for(let x=0;x<100;x++){const c=chartCell(w,x,y);if(c>=13){colors.add(c);atlas.discover(x,y);}}
assert.equal(colors.size,4);const raw=atlas.toJSON(0);assert.ok(validateAtlas(raw,w.code,0));assert.match(raw.regions.C.chart,/g/);
const restored=new RegionAtlas(w,{atlas:raw,fingerprint:worldFingerprint(w)},0);assert.deepEqual(restored.charts.C,atlas.charts.C);
const legacy=await gen('V4-E-1808-1997'),central=await gen(root);
assert.deepEqual(legacy.terrain,central.terrain);assert.deepEqual(legacy.objects,central.objects);assert.deepEqual(legacy.mangrove,central.mangrove);assert.equal(legacy.cold,undefined);
assert.equal((await gen('V5-G-1808-1997')).cold,undefined);
console.log('OK | V5 frio determinístico, costa/campo/geada/neve, virada de atlas, fauna/integridade, V4 intacto',w.coldInfo);
