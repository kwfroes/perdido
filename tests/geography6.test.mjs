import assert from 'node:assert/strict';
import {generateWorld} from '../js/world/index.js';
import {parseCode,ACTIVE_GENERATOR_VERSIONS,GENERATOR_VERSION} from '../js/world/seed.js';
import {REGIONS,regionCode,regionById,boundaryPlan} from '../js/world/regions.js';
import {geographyPlan,geographyToken,edgeLand,SEAM_DEPTH} from '../js/world/geography6.js';
import {worldFingerprint} from '../js/save/worldState.js';
import {components} from '../js/world/algo.js';
import {TERRAIN as TR,WATER_KIND as WK} from '../js/world/constants.js';
import {safeArrival} from '../js/game/regionTravel.js';
const gen=code=>generateWorld(parseCode(code).code),fp=worldFingerprint;
assert.equal(GENERATOR_VERSION,9);assert.deepEqual(ACTIVE_GENERATOR_VERSIONS,[8,9]);
assert.equal(parseCode('nova ilha','E').code.version,9);
const baseline={
 'V6-E-REG-NO-3WSHZU-X':'bbda4af9','V6-E-REG-N-3WSHZU-X':'776a6f5c',
 'V6-E-REG-NE-3WSHZU-F':'ae07e5da','V6-E-REG-O-3WSHZU-X':'fd069e01',
 'V6-E-1808-1997':'6f4691b3','V6-E-REG-L-3WSHZU-F':'b761fee1',
 'V6-E-REG-SO-3WSHZU-X':'27844eff','V6-E-REG-S-3WSHZU-M':'34f55b28','V6-E-REG-SE-3WSHZU-F':'8b056bb0'
};
for(const [c,f] of Object.entries(baseline))assert.equal(fp(await gen(c)),f,c);
console.log('OK: 9 fingerprints V6 preservados.');
const roots=(process.env.GEO_ROOTS||'V6-E-1808-1997,V6-E-QKTB-3QQP,V6-E-CONTINENTE-03,V6-E-ARQUIPELAGO-04').split(',');
for(const root of roots){
 const token=geographyToken(root),plan=geographyPlan(token),worlds=new Map(),kinds={};let islands=0,maxAttempt=0;
 for(const r of REGIONS){
  const code=regionCode(root,r.id),w=await gen(code);worlds.set(r.id,w);
  const profile=plan.profiles[r.id];
  assert.equal(w.code,code);assert.equal(w.W,400);assert.equal(w.H,400);
  assert.deepEqual(w.geography,{version:1,token,id:r.id,...profile});
  assert(w.terrain[w.start.ty*w.W+w.start.tx]!==TR.WATER);
  const mask=Uint8Array.from(w.terrain,(v,i)=>v!==TR.WATER||w.waterKind[i]===WK.FORD?1:0);
  const cc=components(mask,w.W,w.H,1),main=cc.lab[w.start.ty*w.W+w.start.tx];
  assert(main>=0);assert(cc.sizes[main]>20000);
  kinds[profile.kind]=(kinds[profile.kind]||0)+1;
  maxAttempt=Math.max(maxAttempt,w.attempt);islands+=w.vilaIsles.length;
  assert(w.vilaIsles.length>=1);assert(w.vilaIsles.some(v=>v.village));
  for(const v of w.vilaIsles){assert(w.terrain[v.site.ty*w.W+v.site.tx]!==TR.WATER);}
  for(let y=0;y<400;y++)for(let x=0;x<400;x++){
    const i=y*400+x;
    assert.equal(w.terrain[i]===TR.WATER,w.waterKind[i]!==WK.NONE);
    if(Math.min(x,y,399-x,399-y)>=SEAM_DEPTH)continue;
    const dry=edgeLand(profile,x,y);
    assert.equal(w.terrain[i]!==TR.WATER,dry,code+' costura '+x+','+y);
    if(dry){assert.equal(cc.lab[i],main,'costura alcançável');assert(w.reserved[i]);}
    else assert.equal(w.waterKind[i],WK.SEA);
  }
  if(r.id==='C'||profile.kind==='continental'){
    const again=await gen(code);assert.equal(fp(again),fp(w));assert.deepEqual(again.terrain,w.terrain);
  }
 }
 assert.equal(kinds.central,1);assert.equal(kinds.continental,2);assert.equal(kinds.archipelago,3);assert.equal(kinds.giant,3);
 let edges=0;
 for(const r of REGIONS)for(const [dx,dy] of [[1,0],[0,1]]){
  const p=boundaryPlan(root,r.id,dx,dy,60);if(!p)continue;
  const a=worlds.get(r.id),b=worlds.get(p.to);edges++;
  let dry=0,wet=0;
  for(let j=0;j<400;j++){
   const i1=dx?j*400+399:399*400+j,i2=dx?j*400:j;
   assert.equal(a.terrain[i1]===TR.WATER,b.terrain[i2]===TR.WATER,'costura '+r.id+'→'+p.to);
   if(a.terrain[i1]===TR.WATER)wet++;else dry++;
  }
  assert.equal(dry>0,plan.link.a===r.id&&plan.link.b===p.to||plan.link.b===r.id&&plan.link.a===p.to);
  assert(wet>=250);
  for(const parallel of [60,340])for(const backwards of [false,true]){
   const from=backwards?p.to:r.id,d=backwards?-dx:dx,e=backwards?-dy:dy,plan2=boundaryPlan(root,from,d,e,parallel);
   assert(safeArrival(worlds.get(plan2.to),{dx:d,dy:e,plan:plan2},true,true),'chegada segura '+from+'→'+plan2.to);
  }
 }
 assert.equal(edges,12);
 console.log('OK',root,kinds,'ilhas de vila',islands,'máx tentativas',maxAttempt,'12 fronteiras, 48 chegadas');
}
const small=await gen('V6-G-1808-1997');assert.equal(small.W,200);assert.equal(small.geography,undefined);
console.log('OK: V6 determinístico, quatro perfis, costuras secas navegáveis ao redor, V6 intacto.');
