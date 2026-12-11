import assert from 'node:assert/strict';
import {marineForces,marinePhase,rowingLoad,maritimeWear,compassDirection,SEA_BALANCE} from '../js/systems/marinePhysics.js';
import {Boat} from '../js/systems/boat.js';
import {Vitals} from '../js/systems/vitals.js';
import {CONFIG} from '../js/core/config.js';
import {TERRAIN} from '../js/world/constants.js';
import {NO_SEA} from '../js/world/marine.js';
const W=30,H=30,profile={W,H,ox:0,oy:0,types:new Uint8Array(W*H),depth:new Uint8Array(W*H).fill(36)};
const world={W,H,at:(x,y)=>x>=0&&y>=0&&x<W&&y<H?TERRAIN.WATER:TERRAIN.GRASS};
const x=480,y=480,opts={weather:{windX:.25,windY:0,windStrength:.25,rain:0},minutes:700,phase:marinePhase('V3-E-1808-1997'),built:true,skill:0,energy:100};
const storm={...opts,weather:{windX:.95,windY:0,windStrength:.95,rain:1}};
let old;
for(let type=0;type<4;type++){
 profile.types.fill(type);
 const f=marineForces(profile,x,y,opts),g=marineForces(profile,x,y,storm),expert=marineForces(profile,x,y,{...opts,skill:.25});
 assert.deepEqual(f,marineForces(profile,x,y,opts));
 assert.equal(f.wear,SEA_BALANCE[type].built);
 const reinforced=marineForces(profile,x,y,{...storm,reinforced:true});
 assert.equal(reinforced.wear,SEA_BALANCE[type].reinforced);
 assert.ok(reinforced.wear<g.wear&&reinforced.effort<=g.effort&&reinforced.abrasion<=g.abrasion&&reinforced.speed>=g.speed);
 assert.ok(Math.hypot(reinforced.dx,reinforced.dy)<=Math.hypot(g.dx,g.dy)+1e-8);
 assert.equal(marineForces(profile,x,y,{...opts,built:false}).wear,SEA_BALANCE[type].found);
 assert.ok(g.effort>=f.effort&&g.abrasion>=f.abrasion);
 assert.ok(Math.hypot(expert.dx,expert.dy)<=Math.hypot(f.dx,f.dy));
 assert.ok(expert.effort<=f.effort);
 assert.ok(rowingLoad(f,-f.dx,-f.dy)>=rowingLoad(f,f.dx,f.dy));
 assert.ok(Math.hypot(g.dx,g.dy)<=50.00001);
 if(old){assert.ok(f.wear>old.wear);assert.ok(f.effort>old.effort);assert.ok(f.rest<old.rest);assert.ok(f.speed<old.speed);}
 old=f;
}
const f=marineForces(profile,x,y,storm);
assert.ok(maritimeWear(f,0,1,2)>0);
assert.ok(marineForces(profile,x,y,{...storm,energy:0}).speed<f.speed);
assert.ok(marineForces(profile,x,y,{...storm,energy:0}).speed>0);
const b=new Boat(world,null);b.state='sailing';b.x=x;b.y=y;
const none={isDown:()=>false},right={isDown:k=>k==='KeyD'};
b.update(.1,none,false,f);assert.ok(Math.hypot(b.x-x,b.y-y)>0);assert.equal(b.rowDistance,0);
const prev=[b.x,b.y];b.update(.1,right,false,f,true);assert.deepEqual([b.x,b.y],prev);assert.equal(b.moving,false);
b.update(.1,right,false,f);assert.ok(b.rowDistance>0);assert.equal(b.moving,true);
b.x=64;b.y=64;b.update(.1,{isDown:k=>k==='KeyA'||k==='KeyW'},false,f);assert.ok(b.fits(b.x,b.y));
const calm=new Vitals(),rough=new Vitals();calm.update(0,1,{rowing:true,rowLoad:1});rough.update(0,1,{rowing:true,rowLoad:3});
assert.ok(rough.energy<calm.energy&&rough.water<calm.water&&rough.hunger<calm.hunger);
rough.energy=50;calm.energy=50;rough.update(0,1,{rowRest:.32});calm.update(0,1,{});assert.ok(rough.energy<calm.energy);
profile.depth.fill(3);const coast=marineForces(profile,x,y,storm);assert.equal(coast.dx,0);assert.equal(coast.dy,0);assert.equal(coast.wear,1);assert.equal(coast.effort,1);assert.equal(coast.rest,1);assert.equal(coast.abrasion,0);
assert.equal(maritimeWear(coast,95,1,2),190);
profile.types.fill(NO_SEA);assert.equal(marineForces(profile,x,y,opts),null);
assert.equal(marineForces(null,x,y,opts),null);
assert.equal(maritimeWear(null,95,1,1.5),142.5);
assert.equal(compassDirection(0,-1),'N');assert.equal(compassDirection(-1,0),'O');
// Canal raso: reduz propulsão, aumenta carga de remada, sem mudar mar aberto.
b.x=x;b.y=y;b.update(.1,right,false,null);const speed=b.driveSpeed,load=b.rowLoad;
b.channelFactorAt=()=>.78;b.update(.1,right,false,null);assert.equal(b.driveSpeed,speed*.78);assert.ok(b.rowLoad>load);delete b.channelFactorAt;
// Corrente do rio original; não é aplicada em dobro e não deriva pausado.
b.x=x;b.y=y;b.currentAt=()=>[10,0];b.update(1,none,false,null);assert.equal(b.x,x+10);b.update(1,none,true,null,true);assert.equal(b.x,x+10);
// Continuidade do vetor de corrente sem vento através da fronteira global.
profile.types.fill(3);profile.depth.fill(36);
const seamA=marineForces(profile,profile.W*32-.1,y,{...opts,weather:null});
const seamB=marineForces({...profile,ox:profile.W},.1,y,{...opts,weather:null});
assert.ok(Math.hypot(seamA.cx-seamB.cx,seamA.cy-seamB.cy)<.01);
console.log('OK | física das quatro águas, vento/corrente, proteção costeira, desgaste à deriva, exaustão, habilidade, pausa, rio e continuidade');
