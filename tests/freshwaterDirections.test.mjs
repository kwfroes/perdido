import assert from 'node:assert/strict';
import {freshwaterDirection,freshwaterFrame,FRESHWATER_VERTICAL} from '../js/data/freshwaterDirections.js';
import {readPng} from './lib/png.mjs';
import {createHash} from 'node:crypto';
for(const [sheet,[w,h]] of Object.entries(FRESHWATER_VERTICAL)){
 for(const d of ['n','s']){
  const a={sheet,_senseFace:[0,d==='n'?-1:1],state:'walk',anim:'walk',animT:.2};
  assert.equal(freshwaterDirection(a),d);assert.equal(freshwaterFrame(a,false),5);
  a.anim='swim';a.state='swim';assert.equal(freshwaterFrame(a,true),9);
  a.anim='rest';a.state='rest';assert.equal(freshwaterFrame(a,false),2);assert.equal(freshwaterFrame(a,true),8);
  const im=readPng(new URL('../assets/animals/'+sheet+'_'+d+'.png',import.meta.url));
  assert.deepEqual([im.width,im.height],[w*12,h]);const hashes=new Set();
  for(let i=0;i<12;i++){
   let n=0,maxY=-1,bytes=[];
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const p=im.at(i*w+x,y);bytes.push(...p);
    assert([0,255].includes(p[3]));if(p[3]){n++;maxY=y;assert(x>0&&x<w-1);}
   }
   assert(n>35);assert.equal(maxY,i<8?h-1:Math.round(h*.76)-1);
   hashes.add(createHash('sha256').update(Uint8Array.from(bytes)).digest('hex'));
  }
  assert(hashes.size>=10);
 }
 assert.equal(freshwaterDirection({sheet,_senseFace:[3,1]}),null);
}
console.log('OK | oito tiras norte/sul, escala, transparência, apoio, direção e poses.');
