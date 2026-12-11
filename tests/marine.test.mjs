import assert from 'node:assert/strict';
import {MARINE_DEPTH_CAP,NO_SEA,marineDepth,marineClass,depthBand,oceanField,createMarineProfile,marineAt,drawMarineTint} from '../js/world/marine.js';
import {REGIONS,regionCode} from '../js/world/regions.js';
import {TERRAIN,WATER_KIND as WK} from '../js/world/constants.js';
import {generateWorld} from '../js/world/index.js';
import {parseCode} from '../js/world/seed.js';
import {worldFingerprint} from '../js/save/worldState.js';

const root='V3-E-1808-1997',N=400;
function synth(W,H){return {W,H,terrain:new Uint8Array(W*H).fill(TERRAIN.WATER),waterKind:new Uint8Array(W*H).fill(WK.SEA)};}
let s=synth(70,70);s.terrain[35*70+35]=TERRAIN.GRASS;s.waterKind[35*70+35]=WK.NONE;
const d=marineDepth(s);assert.equal(d[35*70+35],0);assert.equal(d[34*70+34],1);assert.equal(d[1*70+1],34);
assert.equal(marineDepth(synth(400,400))[0],MARINE_DEPTH_CAP);
assert.deepEqual([4,5,12,13,25,26].map(depthBand),[0,1,1,2,2,3]);
assert.equal(marineClass(1,4),0);assert.equal(marineClass(1,36),3);
const f=oceanField(root),f2=oceanField(root),g=oceanField('V3-E-MAR-OUTRO');
let difference=false;for(let y=0;y<1200;y+=17)for(let x=0;x<1200;x+=19){
 assert.equal(f(x,y),f2(x,y));if(f(x,y)!==g(x,y))difference=true;
 assert.ok(Math.abs(f(x,y)-f(x+1,y))<.012);assert.ok(Math.abs(f(x,y)-f(x,y+1))<.012);
}assert.ok(difference);
const map=new Map(),allCounts=[0,0,0,0],base=synth(N,N);
for(const r of REGIONS){
 const m=createMarineProfile(base,{enabled:true,rootCode:root,active:r.id});
 assert.equal(m.depth.byteLength+m.types.byteLength+m.tints.byteLength,480000);
 for(const k of m.types)allCounts[k]++;
 map.set(r.id,m);
}
assert.ok(allCounts.every(x=>x>0));
for(const r of REGIONS)for(const q of REGIONS){
 const dx=q.x-r.x,dy=q.y-r.y;if(Math.abs(dx)+Math.abs(dy)!==1)continue;
 const a=map.get(r.id),b=map.get(q.id);
 for(let p=0;p<N;p++){
 const i=dx?(p*N+(dx>0?N-1:0)):((dy>0?N-1:0)*N+p);
 const j=dx?(p*N+(dx>0?0:N-1)):((dy>0?0:N-1)*N+p);
 assert.ok(Math.abs(a.types[i]-b.types[j])<=1);assert.ok(Math.abs(a.tints[i]-b.tints[j])<=1);
 }
}
assert.equal(createMarineProfile(synth(200,200),{enabled:false}),null);
// Real terrain: do not modify geography or contaminate freshwater.
const w=await generateWorld(parseCode(regionCode(root,'N')).code,{yieldFn:async()=>{}}),hash=worldFingerprint(w);
const terrain=w.terrain.slice(),wk=w.waterKind.slice(),profile=createMarineProfile(w,{enabled:true,rootCode:root,active:'N'});
assert.equal(worldFingerprint(w),hash);assert.deepEqual(w.terrain,terrain);assert.deepEqual(w.waterKind,wk);
let land=0,fresh=0,sea=0;
for(let i=0;i<profile.types.length;i++){
 if(w.terrain[i]!==TERRAIN.WATER){assert.equal(profile.types[i],NO_SEA);assert.equal(profile.tints[i],0);land++;}
 else if(w.waterKind[i]!==WK.SEA){assert.equal(profile.types[i],NO_SEA);assert.equal(profile.tints[i],0);fresh++;}
 else {assert.ok(profile.types[i]<=3);sea++;if(profile.depth[i]<=4){assert.equal(profile.types[i],0);assert.equal(profile.tints[i],0);}}
}
assert.ok(land&&fresh&&sea);
assert.equal(marineAt(profile,-1,0),null);
const first=profile.types.findIndex(x=>x<4),sample=marineAt(profile,(first%N)*32+16,Math.floor(first/N)*32+16);assert.equal(sample.type.id,profile.types[first]);
const calls=[],fake={fillStyle:'',fillRect:(...v)=>calls.push(v)};drawMarineTint(fake,profile,12,18,28,34,0,0);for(const [x,y,width,h] of calls){assert.ok(x>=0&&y>=0&&x+width<=512&&y+h<=512);}
console.log('OK | perfis marítimos determinísticos, 24 costuras, 4 tipos, costa protegida, apenas mar, 480 KB por região, fingerprint intacto');
