import assert from 'node:assert/strict';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
import {companionComposition} from '../../js/systems/veteranCompanions.js';
import {VETERAN_CATS,MARVEL_ID,MARVIN_ID} from '../../js/data/veteranCompanions.js';
import {CONFIG} from '../../js/core/config.js';
import {campInside} from '../../js/systems/veteranCamp.js';
process.env.CODE='V5-E-1808-1997';process.env.W='800';process.env.H='450';
const {G}=await import('./harness.mjs');
const avail=Object.fromEntries(Object.keys(VETERAN_CATS).map(id=>[id,true]));
let n=1;while(companionComposition(G.regionAtlas.rootCode||G.world.code,n,avail).join()!==[MARVEL_ID,MARVIN_ID].join())n++;
G.veteran.encounters=n-1;G.clock.setMinutes(5*1440+720);G.applyCalendar();G.terminal.run('veterano chamar');
for(let i=0;i<300&&!G.veteran.active;i++)G.update(.1);
assert(G.veteran.active);let s=G;
function observe(){
 const a=s.veteran.active;assert(a,'Veterano desapareceu durante encontro observado');
 if(Math.hypot(s.player.x-a.x,s.player.y-a.y)>150){
  const q=s.agentPhysics.findFree(s.player,a.x-70,a.y+45,CONFIG.PLAYER.FOOT_W,CONFIG.PLAYER.FOOT_H,(x,y)=>s.veteranTerrain(x,y),64);
  if(q){Object.assign(s.player,q);s.camera.snapTo(...s.camTarget(),s.renderer.width,s.renderer.height);}
 }
}
const phases=new Set();
function checkpoint(){
 const c=s._veteranCamp;if(!c||phases.has(c.phase))return;
 const a=s.veteran.active,old=[a,...a.companions].map(q=>({id:q.id,x:q.x,y:q.y}));
 const raw=JSON.parse(JSON.stringify(s.serialize()));assert(validateSave(raw).ok,validateSave(raw).error);
 const r=new Session({world:G.world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save:raw,deferBindings:true});
 assert(r._veteranCamp&&r._veteranCamp.phase===c.phase,'fase não restaurada: '+c.phase);
 const q=r.veteran.active;assert(q);assert.deepEqual(q.companions.map(c=>c.id),[MARVEL_ID,MARVIN_ID]);
 for(const [i,a] of [q,...q.companions].entries())assert(Math.hypot(a.x-old[i].x,a.y-old[i].y)<.2,'salto na recarga: '+c.phase);
 phases.add(c.phase);s.terminal.dispose();s.cmd.dispose();s=r;
}
s.clock.setMinutes(5*1440+19*60);s.applyCalendar();
for(let i=0;i<1800&&s._veteranCamp?.phase!=='rest';i++){observe();s.update(.1);checkpoint();}
assert(s._veteranCamp?.phase==='rest');assert([s.veteran.active,...s.veteran.active.companions].every(a=>campInside(s._veteranCamp,a)));
s.clock.setMinutes(6*1440+7*60);s.applyCalendar();
for(let i=0;i<1000&&s._veteranCamp;i++){observe();s.update(.1);checkpoint();}
assert.equal(s._veteranCamp,null);assert.deepEqual(s.veteran.active.companions.map(c=>c.id),[MARVEL_ID,MARVIN_ID]);
assert.deepEqual([...phases],['approach','setup','enter','rest','exit','pack']);
console.log('OK | 6 checkpoints consecutivos no acampamento, mesma dupla, sem salto e desmontagem final.');
s.terminal.dispose();s.cmd.dispose();
