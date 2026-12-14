import assert from 'node:assert/strict';
import {readPng} from './lib/png.mjs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {freshwaterPlantAt,nearFreshwaterPlant,drawFreshwaterPlants} from '../js/world/freshwater.js';
for(const [name,w,h] of [['capivara',52,34],['capivara_f',34,24]]){
 const im=readPng(fileURLToPath(new URL('../assets/animals/'+name+'.png',import.meta.url)));
 assert.deepEqual([im.width,im.height],[16*w,h]);
 const seen=new Set();
 for(let i=0;i<16;i++){
  let count=0,yMax=-1,green=0,colors=new Set(),bytes=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const p=im.at(i*w+x,y);bytes.push(...p);assert([0,255].includes(p[3]));
   if(!p[3])continue;
   assert(x>0&&x<w-1);count++;yMax=y;colors.add(p.slice(0,3).join(','));
   if(p[1]>p[0]+10&&p[1]>p[2]+5)green++;
  }
  assert(count>60&&colors.size>30,'arte texturizada e não vazia');
  assert.equal(green,0,'sem mato no quadro '+i);
  assert.equal(yMax,i<12?h-1:Math.round(h*22/34)-1,'apoio/linha de água');
  seen.add(createHash('sha256').update(Uint8Array.from(bytes)).digest('hex'));
 }
 assert.equal(seen.size,16);
}
const im=readPng(fileURLToPath(new URL('../assets/environment/freshwater_plants.png',import.meta.url)));
assert.deepEqual([im.width,im.height],[256,32]);
const plantHashes=new Set();
for(let i=0;i<8;i++){
 let n=0,bytes=[],colors=new Set();
 for(let y=0;y<32;y++)for(let x=0;x<32;x++){
  const p=im.at(i*32+x,y);bytes.push(...p);assert([0,255].includes(p[3]));
  if(p[3]){assert(x>0&&x<31&&y>0&&y<31);n++;colors.add(p.slice(0,3).join(','));}
 }
 assert(n>50&&colors.size>20);
 plantHashes.add(createHash('sha256').update(Uint8Array.from(bytes)).digest('hex'));
}assert.equal(plantHashes.size,8);
const w={W:8,H:8,freshwaterPlants:new Uint8Array(64)};
w.freshwaterPlants[3*8+3]=3;
const t=freshwaterPlantAt(w,27);assert.equal(t.name,'Ninfeia florida');
assert.equal(nearFreshwaterPlant(w,{x:t.x-23,y:t.y,facingVec:[1,0]}).plantIndex,27);
assert.equal(nearFreshwaterPlant(w,{x:t.x-23,y:t.y,facingVec:[-1,0]}),null);
assert.equal(nearFreshwaterPlant(w,{x:t.x,y:t.y,swimming:true}),null);
assert.equal(nearFreshwaterPlant({W:8,H:8},{x:0,y:0}),null);
const calls=[],ctx={save(){},restore(){},drawImage(...a){calls.push(a)}};
assert.equal(drawFreshwaterPlants(ctx,w,96,96,32,32,{width:256,height:32}),1);assert.equal(calls[0][1],96);
console.log('OK | 32 poses nativas únicas, texturizadas, sem mato, alpha binário, âncoras terrestres/aquáticas, 8 plantas e interação por proximidade.');
