import assert from 'node:assert/strict';
import fs from 'node:fs';
import {generateWorld} from '../js/world/index.js';
import {parseCode,GENERATOR_VERSION,ACTIVE_GENERATOR_VERSIONS} from '../js/world/seed.js';
import {REGIONS,regionCode,adjacentRegion} from '../js/world/regions.js';
import {regionProfile} from '../js/world/regionProfiles.js';
import {computeDepth} from '../js/world/depth.js';
import {computeCurrent} from '../js/world/current.js';
import {components} from '../js/world/algo.js';
import {FRESH,AQUATIC_PLANT,freshwaterAt,drawFreshwaterPlants} from '../js/world/freshwater.js';
import {worldFingerprint} from '../js/save/worldState.js';
import {TERRAIN as TR,WATER_KIND as WK} from '../js/world/constants.js';
const gen=c=>generateWorld(parseCode(c).code);
assert.equal(GENERATOR_VERSION,9);assert.deepEqual(ACTIVE_GENERATOR_VERSIONS,[8,9]);
if(process.env.FRESH_LEGACY==='1'){
 const prior=JSON.parse(fs.readFileSync(new URL('../docs/qa/0.5.0a6-results.json',import.meta.url)));
 for(const r of prior.regions){const w=await gen(r.code);assert.equal(worldFingerprint(w),r.fingerprint,r.code);assert(!w.freshwater);console.log('V8 preservado',r.code);}
 process.exit(0);
}
const root=process.env.FRESH_ROOT||'V9-E-1808-1997',worlds=new Map(),results=[];
let wide=0,allPads=0,allReeds=0,allFords=0;
for(const r of REGIONS){
 const w=await gen(regionCode(root,r.id)),d=computeDepth(w),cur=computeCurrent(w,d);
 worlds.set(r.id,w);assert.equal(w.biomePlan.dominant,regionProfile(root,r.id).dominant);
 assert.equal(w.freshwater.length,160000);assert.equal(w.freshwaterPlants.length,160000);
 let deepRiver=0,maxDepth=0,plantCell=-1;
 for(let i=0;i<w.terrain.length;i++){
  const k=w.waterKind[i],f=w.freshwater[i],p=w.freshwaterPlants[i],x=i%w.W,y=Math.floor(i/w.W);
  if(k===WK.RIVER){maxDepth=Math.max(maxDepth,d[i]);if(d[i]>=5)deepRiver++;}
  if(k===WK.FORD){assert.equal(d[i],2);allFords++;}
  if(f&(FRESH.SHALLOW|FRESH.DEEP|FRESH.FORD|FRESH.RAPID)){assert([WK.RIVER,WK.LAKE,WK.FORD].includes(k));assert(!w.brackish[i]);}
  if(f&FRESH.BANK)assert.notEqual(w.terrain[i],TR.WATER);
  if(p){assert(f&FRESH.VEGETATED);assert(!(f&(FRESH.COLD|FRESH.FORD|FRESH.RAPID)));assert(!w.brackish[i]);assert(!w.reserved[i]);assert(k!==WK.SEA);if(p===AQUATIC_PLANT.PAD||p===AQUATIC_PLANT.FLOWER)assert(k===WK.LAKE&&d[i]===1);if(k===WK.RIVER)assert(d[i]===1&&cur.base[i]<.42);plantCell=i;assert.equal(freshwaterAt(w,x*32+16,y*32+16),f);}
  if(w.biomePlan.dominant==='gelo')assert(!p);
  if(w.terrain[i]===TR.WATER)assert(k!==WK.NONE);else assert.equal(k,WK.NONE);
 }
 const lakes=components(Uint8Array.from(w.waterKind,k=>+(k===WK.LAKE)),w.W,w.H,1);
 const row={region:r.id,code:w.code,biome:w.biomePlan.dominant,attempt:w.attempt,riverTiles:w.stats.riverTiles,deepRiver,maxDepth,fordTiles:w.stats.fordTiles,maxLake:Math.max(0,...lakes.sizes),...w.stats.freshwater,fingerprint:worldFingerprint(w)};
 results.push(row);console.log(JSON.stringify(row));if(deepRiver>0)wide++;allPads+=row.pads+row.flowers;allReeds+=row.reeds;
 if(plantCell>=0){let drawn=0;const ctx={save(){},restore(){},drawImage(){drawn++;}};const x=(plantCell%w.W)*32,y=Math.floor(plantCell/w.W)*32;assert(drawFreshwaterPlants(ctx,w,x,y,32,32,{width:256,height:32})>=1);assert(drawn>=1);}
 for(const o of w.objects){const i=Math.floor((o.y-1)/32)*w.W+Math.floor(o.x/32);assert.notEqual(w.waterKind[i],WK.LAKE);}
}
for(const r of REGIONS)for(const [dx,dy] of [[1,0],[0,1]]){const to=adjacentRegion(r.id,dx,dy);if(!to)continue;const a=worlds.get(r.id),b=worlds.get(to.id);for(let j=0;j<400;j++){const i=dx?j*400+399:399*400+j,k=dx?j*400:j;assert.equal(a.waterKind[i],b.waterKind[k]);}}
assert(wide>=1);assert(allPads>0&&allReeds>0&&allFords>0);const again=await gen(root);assert.equal(worldFingerprint(again),worldFingerprint(worlds.get('C')));assert.deepEqual(again.freshwaterPlants,worlds.get('C').freshwaterPlants);
if(process.env.FRESH_OUTPUT)fs.writeFileSync(process.env.FRESH_OUTPUT,JSON.stringify({root,wide,allPads,allReeds,allFords,regions:results},null,2));
if(process.env.FRESH_MAP){const w=worlds.get('C');fs.writeFileSync(process.env.FRESH_MAP,JSON.stringify({W:w.W,H:w.H,water:Array.from(w.waterKind),brackish:Array.from(w.brackish),plants:Array.from(w.freshwaterPlants),terrain:Array.from(w.terrain),biome:Array.from(w.biome),depth:Array.from(computeDepth(w))}));}
console.log('OK | V9 nove regiões, profundidade, vaus, vegetação, costuras, biomas, determinismo:',{wide,allPads,allReeds,allFords});
