import assert from 'node:assert/strict';
import {birthCartography,BIRTH_SEA_MARGIN} from '../js/world/birthCartography.js';
import {RegionAtlas,stageRegionSave,validateAtlas} from '../js/save/regionState.js';
import {generateWorld} from '../js/world/index.js';
import {parseCode} from '../js/world/seed.js';
import {worldFingerprint} from '../js/save/worldState.js';
import {TERRAIN as TR,WATER_KIND as WK} from '../js/world/constants.js';
// Ilha artificial com lago interno, ilha muito próxima, outra desconectada
// com ID igual ao principal e mar distante.
const W=40,H=40,terrain=new Uint8Array(W*H).fill(TR.WATER),waterKind=new Uint8Array(W*H).fill(WK.SEA),islet=new Uint8Array(W*H);
const at=(x,y)=>y*W+x,land=(x,y,id=0)=>{const i=at(x,y);terrain[i]=TR.GRASS;waterKind[i]=WK.NONE;islet[i]=id;};
for(let y=10;y<=20;y++)for(let x=10;x<=20;x++)land(x,y);
terrain[at(15,15)]=TR.WATER;waterKind[at(15,15)]=WK.LAKE;
land(22,15,1);land(24,15,0);
const mock={W,H,terrain,waterKind,islet,start:{x:12*32+16,y:12*32+23}};
const mask=birthCartography(mock);assert.equal(mask[at(15,15)],1);assert.equal(mask[at(20,20)],1);
assert.equal(mask[at(22,15)],0);assert.equal(mask[at(24,15)],0);assert.equal(mask[at(20+BIRTH_SEA_MARGIN,20)],2);assert.equal(mask[at(21+BIRTH_SEA_MARGIN,20)],0);
assert.deepEqual(birthCartography(mock),mask);assert.equal(birthCartography({...mock,start:{x:16,y:16}}),null);
for(const code of ['V9-E-1808-1997','V8-E-1808-1997','V9-E-COSTA-TESTE']){
 const w=await generateWorld(parseCode(code).code),a=new RegionAtlas(w,null,0),m=a.birthMask;
 assert(m);assert.equal(a.counts.C,0);assert.equal(a.percent('C'),0);assert.deepEqual(Object.keys(a.charts),['C']);
 const sidx=Math.floor((w.start.y-1)/32)*w.W+Math.floor(w.start.x/32),id=w.islet[sidx];
 let landN=0,seaN=0,other=0,hidden=0,mainHidden=0;
 for(let i=0;i<m.length;i++){
   if(w.terrain[i]!==TR.WATER&&w.islet[i]!==id){other++;assert.equal(m[i],0);}
   if(m[i]===1&&w.terrain[i]!==TR.WATER)landN++;
   if(!m[i]&&w.terrain[i]!==TR.WATER&&w.islet[i]===id)mainHidden++;
   if(m[i]===2){assert.equal(w.waterKind[i],WK.SEA);seaN++;}
   if(!m[i])hidden++;
 }
 assert(landN>1000&&seaN>0&&hidden>0);assert.equal(mainHidden,0);
 const fp=worldFingerprint(w);if(code==='V9-E-1808-1997')assert.equal(fp,'68a05008');
 const pre=a.toJSON(0);assert.equal(validateAtlas(pre,w.code,0),true);assert.match(pre.birthChart,/[1-9a-g]/);
 assert.equal(pre.regions.C.chart,'0'.repeat(10000));
 a.reveal(w.start.x,w.start.y,1);const data=a.toJSON(1);assert.equal(data.birthChart,pre.birthChart);assert(a.counts.C>0);
 const old=structuredClone(data);delete old.birthChart;
 const reload=new RegionAtlas(w,{atlas:old,fingerprint:fp},1);assert.deepEqual(reload.toJSON(1),data);
 const source={version:1,code:w.code,fingerprint:fp,clock:{minutes:1},player:{x:1000,y:1000},boat:{state:'sailing'},delta:{},atlas:data};
 const trip=stageRegionSave(source,'N','north',{x:1000,y:12500});assert(trip);assert.equal(trip.save.atlas.birthChart,data.birthChart);assert.equal(trip.save.atlas.regions.N.chart,'0'.repeat(10000));
 const north=new RegionAtlas({...w,code:trip.save.code,geography:{id:'N'}},trip.save,1);
 assert.equal(north.active,'N');assert.equal(north.birthMask,null);assert.equal(north.toJSON(1).birthChart,data.birthChart);
 const invalid=structuredClone(data);invalid.birthChart='bad';assert(!validateAtlas(invalid,w.code,1));
 console.log(w.code,{landN,seaN,other,mainHidden,hidden,visited:a.counts.C,fingerprint:fp});
}
console.log('OK | cartografia precisa, ilhas ocultas, faixa marítima, V8/V9, saves antigos e transição sem exploração artificial.');
