import assert from 'node:assert/strict';
import {PROLOGUE_DURATION,Prologue} from '../js/game/prologue.js';
import {PROLOGUE_ATLASES,validPrologueAtlas,shoreFrame,drawProloguePose,POSE_SCALE,SHORE_START,SHORE_FRONT} from '../js/data/prologueSprites.js';
assert.equal(PROLOGUE_DURATION,30);
assert.equal(Object.keys(PROLOGUE_ATLASES).length,4);
const atlas={width:448,height:64},calls=[];
const ctx={drawImage:(...args)=>calls.push(args)};
assert(validPrologueAtlas(atlas));assert(!validPrologueAtlas(null));assert(!validPrologueAtlas({width:447,height:64}));
for(const [frame,t] of [17.5,18.5,19.5,21.5,23.5,24.5,26.5].entries()){
 assert.equal(shoreFrame(t),frame);
 assert(drawProloguePose(ctx,atlas,frame,100.2,200.6));
 const size=Math.round(64*POSE_SCALE[frame]);
 assert.deepEqual(calls.pop(),[atlas,frame*64,0,64,64,Math.round(100.2-32*size/64),Math.round(200.6-63*size/64),size,size]);
}
assert(!drawProloguePose(ctx,null,0,0,0));assert(!drawProloguePose(ctx,atlas,7,0,0));assert.equal(calls.length,0);
const proto=Object.create(Prologue.prototype);
for(const [t,phase] of [[0,'sea'],[6,'drift'],[SHORE_START,'shore'],[SHORE_FRONT,'shore'],[30,'shore']]){
 proto.t=t;assert.equal(proto.phase,phase);assert.equal(proto.done,t===30);
}
let rectangles=0;const sharkCtx={save(){},restore(){},translate(){},fillRect(){rectangles++;}};
proto.shark(sharkCtx,480,270,6.9);assert.equal(rectangles,0);
proto.shark(sharkCtx,480,270,11.5);assert(rectangles>0);
const count=rectangles;proto.shark(sharkCtx,480,270,16);assert.equal(rectangles,count);
console.log('OK | atlas, âncora, sete poses, duração e tubarão visual restrito à deriva');
