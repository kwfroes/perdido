import assert from 'node:assert/strict';
import {footRect,overlaps} from '../../js/engine/agentPhysics.js';
process.env.CODE='V5-E-1808-1997';process.env.W='800';process.env.H='450';
const {G}=await import('./harness.mjs');
G.clock.setMinutes(5*1440+720);G.applyCalendar();G.terminal.run('veterano chamar');
for(let i=0;i<300&&!G.veteran.active;i++)G.update(.1);
const a=G.veteran.active;assert(a);
assert(G.assets.veteranCampBase&&G.assets.veteranCampRoof&&G.assets.veteranCampClosedBase&&G.assets.veteranCampClosedRoof);
let deployed=false;
for(let i=0;i<250&&!deployed;i++){
 deployed=G.veteranDeployCamp();
 if(!deployed)G.update(.1);
}
assert(deployed,'clareira não encontrada');
const c=G._veteranCamp;assert.equal(c.slots.length,3);
assert(G.agentPhysics.bodies.has(c));
assert(!G.veteranDeployCamp());
assert.equal(G.terminal.run('veterano fechar'),'Barraca fechada.');
assert(c.closed);
assert.equal(G.terminal.run('veterano abrir'),'Barraca aberta.');
assert(!c.closed);
for(let i=0;i<20;i++)G.update(.1);
assert(G._veteranCamp===c);
assert(G.agentPhysics.bodies.has(c));
const canvas=document.createElement('canvas');canvas.width=120;canvas.height=130;const ctx=canvas.getContext('2d');ctx.translate(60-c.x,100-c.y);
G.veteranCampDraw(ctx,c,'base');G.veteranCampDraw(ctx,c,'roof');
assert(ctx.getImageData(0,0,120,130).data.some((v,i)=>i%4===3&&v>0));
assert(G.veteranPackCamp());assert.equal(G._veteranCamp,null);assert(!G.agentPhysics.bodies.has(c));
console.log('OK: barraca real, 2 artes, comandos, colisão, atualização e recolhimento');
