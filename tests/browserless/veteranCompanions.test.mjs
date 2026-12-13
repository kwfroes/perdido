import assert from 'node:assert/strict';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
import {makePortableExport,parsePortableImport} from '../../js/save/portableSave.js';
import {stageRegionSave} from '../../js/save/regionState.js';
import {EVA_ID,VETERAN_CATS} from '../../js/data/veteranCompanions.js';
import {catDry,catSnapshot} from '../../js/systems/veteranCompanions.js';
import {veteranObserved} from '../../js/systems/veteran.js';
import {CONFIG} from '../../js/core/config.js';
import {footRect,overlaps} from '../../js/engine/agentPhysics.js';
process.env.CODE='V5-E-1808-1997';process.env.W='800';process.env.H='450';
const {G,step,shot}=await import('./harness.mjs');const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
G.clock.setMinutes(5*1440+720);G.applyCalendar();G.terminal.run('veterano chamar');
for(let i=0;i<160&&!G.veteran.active;i++)G.update(.1);
const a=G.veteran.active;assert(a);assert.equal(a.companions.length,1);const c=a.companions[0];assert.equal(c.id,EVA_ID);
assert(!veteranObserved(c,G.veteranView(),G.player));assert(G.agentPhysics.bodies.has(c));assert(!G.fauna.animals.includes(c));assert.equal(G.agentPhysics.bodies.get(c).kind,'veteran-cat');
const [w,h]=VETERAN_CATS[EVA_ID].foot,{FOOT_W:pw,FOOT_H:ph}=CONFIG.PLAYER;let length=0,maximum=0,old={x:c.x,y:c.y},modes=new Set(),dirs=new Set();
for(let i=0;i<650;i++){
 if(d(G.player,a)>100){const q=G.agentPhysics.findFree(G.player,a.x-40,a.y,pw,ph,(x,y)=>G.veteranTerrain(x,y),64);if(q){Object.assign(G.player,q);G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);}}
 G.update(.1);assert.equal(G.veteran.active,a);assert.equal(a.companions[0],c);
 assert(catDry(G,c.x,c.y));assert(G.agentPhysics.free(c,c.x,c.y,w,h,null,false));assert(!overlaps(footRect(c.x,c.y,w,h),footRect(a.x,a.y,pw,ph)));
 const moved=d(c,old);assert(moved<6.1,'teleport: '+moved);length+=moved;old={x:c.x,y:c.y};maximum=Math.max(maximum,d(c,a));modes.add(c.mode);dirs.add(c.dir);
}
assert(length>350,'Eva precisa caminhar: '+length);assert(modes.has('explore'));assert(modes.has('return')||modes.has('follow'));assert(maximum<190,maximum);assert(dirs.size>=4,dirs.size);
const raw=JSON.parse(JSON.stringify(G.serialize()));assert(validateSave(raw).ok,validateSave(raw).error);
const portable=await makePortableExport(raw),imported=await parsePortableImport(portable.bytes);assert(imported.ok);
const R=new Session({world:G.world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save:imported.data,deferBindings:true});assert.deepEqual(catSnapshot(R.veteran.active.companions[0]),catSnapshot(c));
const dup=structuredClone(raw);dup.veteran.active.companions.push(catSnapshot(c));assert(!validateSave(dup).ok);
const legacy=structuredClone(raw);delete legacy.veteran.active.companions;assert(validateSave(legacy).ok);
const staged=stageRegionSave({...raw,scene:null,boat:{...raw.boat,state:'sailing'}},'N','test',{x:100,y:100});assert(staged);assert.equal(staged.save.veteran.active,null);assert(validateSave(staged.save).ok);
// apresentação real em y-sort e pixels de Eva
const cv=document.createElement('canvas');cv.width=64;cv.height=64;const ctx=cv.getContext('2d');ctx.translate(32-c.x,50-c.y);G.veteranCatDraw(ctx,c);assert(ctx.getImageData(0,0,64,64).data.some((v,i)=>i%4===3&&v===255));
step(1);if(process.env.CAT_SHOT)await shot('veteran-eva');
// Jogador vendo Eva impede a saída mesmo que o Veterano esteja distante.
const savepos={x:a.x,y:a.y};Object.assign(a,{x:c.x>6400?1000:11000,y:c.y>6400?1000:11000,pause:60,offscreen:11.9});Object.assign(G.player,{x:c.x+30,y:c.y});G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);G.veteranStep(.2);assert.equal(a.offscreen,0);assert.equal(G.veteran.active,a);Object.assign(a,savepos);
Object.assign(G.player,{x:c.x>6400?1000:11000,y:c.y>6400?1000:11000});G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);a.offscreen=11.9;G.veteranStep(.2);assert.equal(G.veteran.active,null);assert(!G.agentPhysics.bodies.has(c));
console.log('OK | Eva real, '+Math.round(length)+'px percorridos, distância máxima '+Math.round(maximum)+'px, '+[...modes].join('/')+', '+dirs.size+' direções; save portátil, legado, render, saída conjunta.');
