import assert from 'node:assert/strict';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
import {VETERAN_CATS,EVA_ID,DOLLY_ID,MARVEL_ID,MARVIN_ID} from '../../js/data/veteranCompanions.js';
import {catDry,catSnapshot,companionComposition,restoreVeteranCats,removeVeteranCats} from '../../js/systems/veteranCompanions.js';
import {rememberCat,petCat} from '../../js/systems/veteranCatLessons.js';
import {CONFIG} from '../../js/core/config.js';
import {footRect,overlaps} from '../../js/engine/agentPhysics.js';
process.env.CODE='V5-E-1808-1997';process.env.W='800';process.env.H='450';
const {G}=await import('./harness.mjs'),d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const avail=Object.fromEntries(Object.keys(VETERAN_CATS).map(id=>[id,true]));
const {FOOT_W:pw,FOOT_H:ph}=CONFIG.PLAYER;
for(const expected of [[MARVEL_ID,MARVIN_ID],[EVA_ID,DOLLY_ID]]){
 let n=1;while(companionComposition(G.regionAtlas.rootCode||G.world.code,n,avail).join()!==expected.join())n++;
 G.veteran.encounters=n-1;G.clock.setMinutes(5*1440+720);G.applyCalendar();G.terminal.run('veterano chamar');
 for(let i=0;i<300&&!G.veteran.active;i++)G.update(.1);
 const a=G.veteran.active;assert(a);assert.deepEqual(a.companions.map(c=>c.id),expected);
 const cats=a.companions;assert(cats.every(c=>G.agentPhysics.bodies.has(c)));
 let max=0,distances=[0,0],rests=0;const old=cats.map(c=>({...c}));
 for(let i=0;i<450;i++){
  if(d(G.player,a)>100){const q=G.agentPhysics.findFree(G.player,a.x-40,a.y,pw,ph,(x,y)=>G.veteranTerrain(x,y),64);if(q){Object.assign(G.player,q);G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);}}
  G.update(.1);assert.equal(G.veteran.active,a);
  const rects=cats.map(c=>footRect(c.x,c.y,...VETERAN_CATS[c.id].foot));
  assert(!overlaps(...rects),'gatos sobrepostos');
  for(let j=0;j<2;j++){const c=cats[j];assert(catDry(G,c.x,c.y));assert(!overlaps(rects[j],footRect(a.x,a.y,pw,ph)));const delta=d(c,old[j]);assert(delta<7,'teleporte');distances[j]+=delta;Object.assign(old[j],c);}
  if(cats.some(c=>c.id===DOLLY_ID&&['sleep','stretch'].includes(c.pose)))rests++;
  max=Math.max(max,d(...cats));
 }
 assert(distances.every(v=>v>80),distances);assert(max<260,max);
 if(expected.includes(DOLLY_ID))assert(rests>5,'Dolly não descansou');
 const raw=JSON.parse(JSON.stringify(G.serialize()));assert(validateSave(raw).ok,validateSave(raw).error);
 const R=new Session({world:G.world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save:raw,deferBindings:true});
 assert.deepEqual(R.veteran.active.companions.map(catSnapshot),cats.map(catSnapshot));
 if(expected.includes(MARVIN_ID)){
  const c=cats[1];rememberCat(G.veteran,c.id);assert(!petCat(G.veteran,c.id));
  const oldIm=G.assets.veteranCats[c.id];delete G.assets.veteranCats[c.id];assert(!restoreVeteranCats(G,a));assert.equal(G.veteranCatEntities(G.veteranView()).length,0);G.assets.veteranCats[c.id]=oldIm;
  const broken=structuredClone(raw);broken.veteran.active.companions.pop();assert(!validateSave(broken).ok);
 }
 // Both companions really render from their own sheets.
 for(const c of cats){const cv=document.createElement('canvas');cv.width=cv.height=80;const ctx=cv.getContext('2d');ctx.translate(40-c.x,55-c.y);G.veteranCatDraw(ctx,c);assert(ctx.getImageData(0,0,80,80).data.some((v,i)=>i%4===3&&v===255));}
 console.log('OK |',expected.join('+'),'distâncias percorridas',distances.map(Math.round),'separação máx.',Math.round(max),'pausas Dolly',rests);
 // end and reset via public command (new independent encounter).
 removeVeteranCats(G,a);G.agentPhysics.remove(a);G.veteran.active=null;G.veteran.catMemory={};G.veteran.dialogueHistory=[];G.veteran.dialogueSeen=[];G.veteran.pendingDay=null;
}
