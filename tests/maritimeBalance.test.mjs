import assert from 'node:assert/strict';
import {marineForces,boatDrive,maritimeWear,seaRepairRisk,marinePhase,SEA_BALANCE} from '../js/systems/marinePhysics.js';
import {Vitals} from '../js/systems/vitals.js';
import {Boat} from '../js/systems/boat.js';
import {TERRAIN} from '../js/world/constants.js';
const W=30,H=30,p={W,H,ox:0,oy:0,types:new Uint8Array(W*H),depth:new Uint8Array(W*H).fill(36)};
const root='V3-E-1808-1997',phase=marinePhase(root);
const found={},common={built:true},reinforced={built:true,reinforced:true},sail={built:true,reinforced:true,sailboat:true};
const clear={windX:.25,windY:0,windStrength:.25,rain:0},storm={windX:-.95,windY:0,windStrength:.95,rain:1},tail={...storm,windX:.95};
const forces=(type,boat,weather,energy=100,skill=0)=>{p.types.fill(type);return marineForces(p,480,480,{...boat,weather,energy,phase,skill});};
// Tabela vigente e desgaste sobre TODAS as classes.
for(let type=0;type<4;type++){
 const f=[found,common,reinforced,sail].map(b=>forces(type,b,storm));
 assert.deepEqual(f.map(v=>v.wear),['found','built','reinforced','sail'].map(k=>SEA_BALANCE[type][k]));
 assert.ok(f[3].wear<f[2].wear&&f[2].wear<f[1].wear&&f[1].wear<f[0].wear);
 assert.ok(f[3].abrasion<=f[2].abrasion&&f[2].abrasion<=f[1].abrasion);
}
const f=forces(3,sail,tail),rev=forces(3,sail,storm);
const down=boatDrive(f,1,0,sail),against=boatDrive(rev,1,0,sail),tack=boatDrive(rev,0,1,sail);
assert.equal(against.mode,'paddle');assert.equal(boatDrive(rev,1,0,{...sail,hasPaddle:false}).mode,'maneuver');
assert.ok(down.speed>against.speed&&tack.speed>against.speed);
assert.ok(down.load<against.load&&down.load<boatDrive(forces(3,common,tail),1,0,common).load);
assert.ok(boatDrive(f,1,0,{...sail,energy:0}).speed>=down.speed*.84);
assert.ok(boatDrive(rev,1,0,{...sail,energy:0}).speed<against.speed*.5);
assert.ok(maritimeWear(f,0,1,2)>0);
assert.ok(seaRepairRisk(forces(3,common,storm),0,true)>seaRepairRisk(forces(0,common,clear)));
assert.ok(seaRepairRisk(f,.25,true,true,true)<seaRepairRisk(f,0,true,true,true));
assert.ok(seaRepairRisk(rev,0,true,true,true)<seaRepairRisk(rev,0,true,false,false));
// Sem remo, em calmaria, permite manobra de emergência, não é propulsão plena.
const weak=forces(0,sail,{windX:0,windY:0,windStrength:0,rain:0});
assert.equal(boatDrive(weak,1,0,{...sail,hasPaddle:false}).mode,'maneuver');
assert.ok(boatDrive(weak,1,0,{...sail,hasPaddle:false}).speed<boatDrive(weak,1,0,sail).speed*.25);
// Vento costeiro ainda atua na vela; deriva/abrasão permanecem protegidas.
p.depth.fill(3);
const coast=forces(0,sail,tail);
assert.equal(coast.dx,0);assert.equal(coast.abrasion,0);assert.ok(boatDrive(coast,1,0,sail).speed>boatDrive(weak,1,0,sail).speed);
p.depth.fill(36);
// Casco maior não cruza a borda, não colide com píer e permanece ancorado.
const world={W,H,at:(x,y)=>x>=0&&y>=0&&x<W&&y<H?TERRAIN.WATER:TERRAIN.GRASS};
const b=new Boat(world,null);b.sailboat=true;b.reinforced=true;b.x=b.y=480;b.state='sailing';
assert.ok(!b.fits(79,480));assert.ok(b.fits(80,480));
b.blockedAt=(x,y)=>x>=500&&x<564&&y>=416&&y<544;assert.ok(!b.fits(480,480));b.blockedAt=null;
b.cabin=true;b.update(.25,{isDown:()=>true},false,f);assert.equal(b.driveMode,'cabin');assert.equal(b.rowDistance,0);assert.ok(b.actualSpeed>0);
b.state='moored';const xy=[b.x,b.y];b.update(1,{isDown:()=>true},false,f);assert.deepEqual([b.x,b.y],xy);
// Travessia comparativa longa em condições uniformes, SEM reparos/consumíveis.
// Repouso idêntico para todas: aos 15 de energia até recuperar 65.
function voyage(type,boat,weather,goal=12000){
 let x=0,t=0,wear=0,rest=false;const v=new Vitals(),max=43597*(boat.sailboat?12:boat.reinforced?6:boat.built?3:1),dt=.25;
 for(;t<1800&&x<goal&&wear<max;t+=dt){
  const f=forces(type,boat,weather,v.energy);
  if(v.energy<15)rest=true;else if(v.energy>=65)rest=false;
  const d=rest?{speed:0,load:0}:boatDrive(f,1,0,{...boat,energy:v.energy});
  const vx=d.speed+f.dx,vy=f.dy;x+=vx*dt;
  wear+=maritimeWear(f,Math.hypot(vx,vy)*dt,dt,weather.rain?2:1);
  v.update(dt*2,dt,{rowing:!rest,rowLoad:d.load,rowRest:f.rest,moving:!rest});
  if(v.water<1||v.hp<1)break;
 }
 return {reached:x>=goal,dist:Math.round(x),seconds:Math.round(t),wearPct:Math.round(wear/max*100),energy:Math.round(v.energy),water:Math.round(v.water)};
}
const boats=[found,common,reinforced,sail],calm=boats.map(b=>voyage(0,b,clear)),rough=boats.map(b=>voyage(2,b,storm)),hard=boats.map(b=>voyage(3,b,storm)),windward=boats.map(b=>voyage(3,b,tail));
assert.ok(calm.every(r=>r.reached));
assert.ok(!rough[1].reached&&rough[2].reached&&rough[3].reached);
assert.ok(!hard[1].reached&&!hard[2].reached&&hard[3].reached);
assert.ok(hard[3].wearPct>0&&hard[3].wearPct<rough[2].wearPct);
assert.ok(windward[3].reached&&windward[3].seconds<hard[3].seconds);
console.log('OK | 4 embarcações × mares, polar, manobra, vento costeiro, reparo, cabine, ancoragem e travessia física longa');
console.log(JSON.stringify({calm,rough,hard,windward},null,2));
