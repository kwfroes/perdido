import assert from 'node:assert/strict';
import {generateWorld} from '../js/world/index.js';
import {parseCode,GENERATOR_VERSION,ACTIVE_GENERATOR_VERSIONS} from '../js/world/seed.js';
import {REGIONS,regionCode,adjacentRegion} from '../js/world/regions.js';
import {worldFingerprint} from '../js/save/worldState.js';
import {components} from '../js/world/algo.js';
import {TERRAIN as TR,WATER_KIND as WK} from '../js/world/constants.js';
import {regionProfile} from '../js/world/regionProfiles.js';
const gen=c=>generateWorld(parseCode(c).code);
assert.equal(GENERATOR_VERSION,9);assert.deepEqual(ACTIVE_GENERATOR_VERSIONS,[8,9]);
const baseline={"V7-E-REG-NO-FXEZ31-M": "b41ea3d3", "V7-E-REG-N-FXEZ31-F": "7c139a9a", "V7-E-REG-NE-FXEZ31-X": "71cd1579", "V7-E-REG-O-FXEZ31-X": "557363d2", "V7-E-1808-1997": "330653fb", "V7-E-REG-L-FXEZ31-X": "2e814f66", "V7-E-REG-SO-FXEZ31-X": "412ea383", "V7-E-REG-S-FXEZ31-D": "c4b70a74", "V7-E-REG-SE-FXEZ31-X": "c69320c7"};
if(process.env.LAKE_SKIP_LEGACY!=='1')for(const [code,fp] of Object.entries(baseline))assert.equal(worldFingerprint(await gen(code)),fp,code);
console.log('OK | fingerprints V7 preservados (quando habilitado).');
if(process.env.LAKE_ONLY_LEGACY==='1')process.exit(0);
const root=process.env.LAKE_ROOT||'V8-E-1808-1997',worlds=new Map();
let large=0,ponds=0,villages=0;
for(const r of REGIONS){
 const w=await gen(regionCode(root,r.id));worlds.set(r.id,w);
 const lakes=components(Uint8Array.from(w.waterKind,k=>+(k===WK.LAKE)),w.W,w.H,1);
 const max=Math.max(0,...lakes.sizes);if(max>500)large++;
 const land=components(Uint8Array.from(w.terrain,(t,i)=>+(t!==TR.WATER||w.waterKind[i]===WK.FORD)),w.W,w.H,1);
 const main=land.lab[w.start.ty*w.W+w.start.tx];assert(main>=0);
 assert.equal(w.biomePlan.dominant,regionProfile(root,r.id).dominant);
 for(let i=0;i<w.terrain.length;i++){
  if(w.waterKind[i]===WK.LAKE){assert.equal(w.terrain[i],TR.WATER);assert(!w.brackish[i]);}
  if(w.terrain[i]!==TR.WATER)assert.equal(w.waterKind[i],WK.NONE);
 }
 for(const v of w.vilaIsles){
  if(v.village)villages++;
  assert.equal(w.islet[v.site.ty*w.W+v.site.tx],v.id);
  assert(w.terrain[v.site.ty*w.W+v.site.tx]!==TR.WATER);
  if(v.pond){ponds++;assert.equal(w.waterKind[v.pond.ty*w.W+v.pond.tx],WK.LAKE);}
 }
 for(const o of w.objects){const i=Math.floor((o.y-1)/32)*w.W+Math.floor(o.x/32);if(w.waterKind[i]===WK.LAKE)assert.fail('objeto em lago '+o.type);}
 console.log(JSON.stringify({region:r.id,code:w.code,biome:w.biomePlan.dominant,lakeTiles:w.stats.lakeTiles,maxLake:max,communityPonds:w.vilaIsles.filter(v=>v.pond).length,fingerprint:worldFingerprint(w)}));
}
for(const r of REGIONS)for(const [dx,dy] of [[1,0],[0,1]]){
 const to=adjacentRegion(r.id,dx,dy);if(!to)continue;
 const a=worlds.get(r.id),b=worlds.get(to.id);
 for(let j=0;j<400;j++){const i=dx?j*400+399:399*400+j,k=dx?j*400:j;assert.equal(a.terrain[i]===TR.WATER,b.terrain[k]===TR.WATER);}
}
assert(large>=1&&ponds>=1&&villages>=9);
const again=await gen(root);assert.equal(worldFingerprint(again),worldFingerprint(worlds.get('C')));
console.log('OK',{large,ponds,villages});
