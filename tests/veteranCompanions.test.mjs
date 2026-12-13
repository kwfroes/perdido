import assert from 'node:assert/strict';
import fs from 'node:fs';
import {VETERAN_CATS,EVA_ID,DOLLY_ID,MARVEL_ID,MARVIN_ID,CAT_ROWS,companionFrame,validCompanionSheet} from '../js/data/veteranCompanions.js';
import {companionComposition,validVeteranCompanions,catSnapshot} from '../js/systems/veteranCompanions.js';
const spec=VETERAN_CATS[EVA_ID];assert(spec.protectedMemorial&&!spec.recruitable&&spec.lifeStage==='kitten');
assert.equal(Object.values(VETERAN_CATS).filter(c=>c.enabled).length,4);
const buf=fs.readFileSync(spec.file);assert(validCompanionSheet({width:buf.readUInt32BE(16),height:buf.readUInt32BE(20)}));
for(const [dir,row] of Object.entries(CAT_ROWS)){
 assert.deepEqual(companionFrame({dir}),{row,col:0});for(let i=0;i<3;i++)assert.deepEqual(companionFrame({dir,moving:true,stepAcc:i*5}),{row,col:i+1});
}
assert.deepEqual(companionFrame({pose:'sleep'}),{row:8,col:1});
const key='V5-E-1808-1997';let yes=0;for(let i=1;i<=500;i++){const result=companionComposition(key,i,true);assert.deepEqual(result,companionComposition(key,i,true));yes+=result.length;assert.deepEqual(companionComposition(key,i,false),[]);}assert(yes>350&&yes<450,yes);
const c={id:EVA_ID,x:300,y:400,mode:'follow',dir:'down',seq:0,moving:true,_target:{x:400,y:500}};
assert(validVeteranCompanions(undefined,12800));assert(validVeteranCompanions([catSnapshot(c)],12800));assert(!validVeteranCompanions([c,c],12800));assert(!validVeteranCompanions([{...c,id:'veteran_cat_marvel'}],12800));assert(!validVeteranCompanions([{...c,x:-1}],12800));assert(!validVeteranCompanions([{...c,mode:'fake'}],12800));assert(!Object.hasOwn(catSnapshot(c),'_target'));
const avail=Object.fromEntries(Object.keys(VETERAN_CATS).map(id=>[id,true])),groups=new Set();
for(const [id,sp] of Object.entries(VETERAN_CATS)){const b=fs.readFileSync(sp.file);assert(validCompanionSheet({width:b.readUInt32BE(16),height:b.readUInt32BE(20)},id));}
for(let n=1;n<=500;n++){const ids=companionComposition(key,n,avail);groups.add(ids.join(','));assert(validVeteranCompanions(ids.map(id=>({...c,id})),12800));assert(ids.includes(MARVEL_ID)===ids.includes(MARVIN_ID));const missing=companionComposition(key,n,{...avail,[MARVIN_ID]:false});assert(!missing.includes(MARVEL_ID));}
assert.equal(groups.size,5);assert(!validVeteranCompanions([{...c,id:MARVIN_ID}],12800));assert(!validVeteranCompanions([{...c,id:MARVEL_ID},{...c,id:EVA_ID}],12800));
assert.deepEqual(companionFrame({id:DOLLY_ID,pose:'sleep'}),{row:8,col:2});
assert.deepEqual(companionFrame({id:MARVIN_ID,pose:'sleep'}),{row:8,col:3});
console.log('OK | Eva, 36 quadros, catálogo, composição determinística, legado, duplicação e validação.');
