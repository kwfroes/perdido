import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {VETERAN_SPRITES as S,veteranDirection,veteranFrame,validVeteranSheet} from '../js/data/veteranSprites.js';
const png=readFileSync(new URL('../'+S.file,import.meta.url));
assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
assert(validVeteranSheet({width:png.readUInt32BE(16),height:png.readUInt32BE(20)}));
assert.equal(png[25],6,'RGBA');
assert(!validVeteranSheet(null));
assert(!validVeteranSheet({width:240,height:256}));
assert.deepEqual(Object.values(S.rows),[0,1,2,3,4,5,6,7]);
for(const [dx,dy,dir] of [[0,1,'down'],[0,-1,'up'],[1,0,'right'],[-1,0,'left'],[1,1,'downRight'],[-1,1,'downLeft'],[-1,-1,'upLeft'],[1,-1,'upRight']]){
  assert.equal(veteranDirection(dx,dy),dir);
  const frames=Array.from({length:5},(_,i)=>veteranFrame({dx,dy,moving:true,stepAcc:i*S.stepDistance}));
  assert.deepEqual(frames.map(f=>f.col),[0,1,2,3,0]);
  assert(frames.every(f=>f.row===S.rows[dir]));
  assert.deepEqual(veteranFrame({previous:dir}),{dir,row:S.rows[dir],col:4});
}
assert.equal(veteranFrame({dx:0,dy:0,moving:true,previous:'up'}).col,4);
assert.equal(veteranDirection(NaN,0,'bad'),'down');
console.log('OK: atlas RGBA, 8 direções, 4 passos, idle e memória de orientação.');
