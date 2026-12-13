import assert from 'node:assert/strict';
import {campGeometry,campFits,findCamp,campEntities,drawCamp,campWantsShelter,findCampFire,validCamp} from '../js/systems/veteranCamp.js';
const c=campGeometry(400,400);
assert.equal(c.slots.length,3);
const ok={dry:()=>true,free:()=>true,reachable:()=>true,threat:()=>false};
assert(campFits(c,ok));
assert(!campFits(c,{...ok,dry:(x,y)=>x!==356}));
assert(!campFits(c,{...ok,free:(x,y,w)=>w!==88}));
assert(!campFits(c,{...ok,reachable:()=>false}));
assert(!campFits(c,{...ok,threat:()=>true}));
assert.equal(findCamp({x:400,y:400}, {...ok,dry:()=>false}),null);
const result=findCamp({x:400,y:400},ok);assert(result&&campFits(result,ok));
assert.deepEqual(campEntities(c,{x:300,y:300,w:200,h:200}).map(x=>x.layer),['base','roof']);
assert.deepEqual(campEntities(c,{x:0,y:0,w:20,h:20}),[]);
const args=[];drawCamp({drawImage:(...a)=>args.push(a)},{veteranCampBase:{}},c,'base');assert.equal(args.length,1);
console.log('OK: implantação, 3 posições, solo, colisão, ameaça, acesso, busca limitada e ordenação de camadas');

assert(!campWantsShelter(12,7,false));assert(campWantsShelter(12,8,false));assert(campWantsShelter(12,0,true));assert(campWantsShelter(18,0,false));assert(!findCampFire(c,()=>false));assert(findCampFire(c,()=>true));assert(validCamp(undefined,12800,3));
