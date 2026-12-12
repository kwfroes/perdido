import fs from 'node:fs';
import assert from 'node:assert/strict';
import {generateWorld} from '../js/world/index.js';
import {parseCode,GENERATOR_VERSION} from '../js/world/seed.js';
import {regionCode,REGIONS} from '../js/world/regions.js';
import {regionProfile,biomeCandidates} from '../js/world/regionProfiles.js';
import {TERRAIN as TR,WATER_KIND as WK,BIOME,ZONE} from '../js/world/constants.js';
import {chartCell,RegionAtlas,validateAtlas} from '../js/save/regionState.js';
import {worldFingerprint} from '../js/save/worldState.js';
import {OBJECT_DEFS} from '../js/data/objects.js';
import {targetKind} from '../js/data/items.js';
import {HydrationMixin} from '../js/game/hydration.js';
const root='V4-E-1808-1997';
assert.equal(GENERATOR_VERSION,5);
const gen=c=>generateWorld(parseCode(c).code);
const w=await gen(root),copy=await gen(root),legacy=await gen('V3-E-1808-1997');
assert.ok(w.mangroveInfo.land>100&&w.mangroveInfo.water>100&&w.mangroveInfo.trees>10);
assert.deepEqual(w.mangrove,copy.mangrove);assert.deepEqual(w.objects,copy.objects);
assert.equal(worldFingerprint(w),worldFingerprint(copy));
assert.deepEqual(w.terrain,legacy.terrain);assert.deepEqual(w.waterKind,legacy.waterKind);
let n=0;for(let i=0;i<w.mangrove.length;i++){if(w.brackish[i]){assert.equal(w.terrain[i],TR.WATER);assert.ok([WK.SEA,WK.RIVER].includes(w.waterKind[i]));}
 if(w.zone[i]===ZONE.MANGUE){assert.notEqual(w.terrain[i],TR.WATER);assert.equal(w.biome[i],BIOME.MANGUE);assert.ok(!w.reserved[i]);n++;}}
assert.equal(n,w.mangroveInfo.land);
for(const o of w.objects.filter(o=>o.type.startsWith('tree_mangue'))){assert.equal(w.zone[Math.floor((o.y-1)/32)*w.W+Math.floor(o.x/32)],ZONE.MANGUE);assert.equal(targetKind(o.type),'tree');assert.ok(OBJECT_DEFS[o.type].collider);}
const chart=new RegionAtlas(w,null,0);let wet,soil;
for(let y=0;y<100;y++)for(let x=0;x<100;x++){const color=chartCell(w,x,y);if(color===11){soil=[x,y];chart.discover(x,y);}if(color===12){wet=[x,y];chart.discover(x,y);}}
assert.ok(soil&&wet);assert.ok(validateAtlas(chart.toJSON(0),w.code,0));
const [x,y]=wet;const fake={world:w,player:{x:(x*4+2)*32+16-28,y:(y*4+2)*32+20,facingVec:[1,0]},boat:{sailing:false}};
assert.equal(HydrationMixin.prototype.waterAhead.call(fake).kind,'brackish');
for(const r of REGIONS.filter(r=>r.id!=='C')){const candidate=biomeCandidates(regionProfile(root,r.id),{coast:true,estuary:true,salinity:.35,altitude:.1}).includes('manguezal');assert.equal(regionCode(root,r.id).endsWith('-M'),candidate);}
const small=await gen('V4-G-1808-1997');assert.equal(small.mangroveInfo.land,0);
const south=await gen(regionCode(root,'S')),cold=await gen(regionCode(root,'O'));
assert.ok(south.mangroveInfo.land>0);assert.equal(cold.mangroveInfo.land,0);
const spriteSpecs=Object.entries(OBJECT_DEFS).filter(([k,v])=>v.dir==='mangrove').map(([k,v])=>[v.img,v.sprite]);
for(const [name,[w,h]] of spriteSpecs){const png=fs.readFileSync(new URL('../assets/mangrove/'+name+'.png',import.meta.url));assert.equal(png.readUInt32BE(16),w,name);assert.equal(png.readUInt32BE(20),h,name);assert.equal(png[25],6,'PNG RGBA '+name);}
console.log('OK | V4 determinístico, estuários, clima, zona, árvores, água não potável, atlas e V3 intacto',w.mangroveInfo,south.mangroveInfo);
