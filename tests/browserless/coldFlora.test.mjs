import assert from 'node:assert/strict';
import fs from 'node:fs';
process.env.CODE='V5-E-1808-1997';process.env.W='960';process.env.H='540';
const {G,shot}=await import('./harness.mjs');
const {Session}=await import('../../js/game/session.js');
const {generateWorld}=await import('../../js/world/index.js');
const {parseCode}=await import('../../js/world/seed.js');
const {worldFingerprint}=await import('../../js/save/worldState.js');
const {validateSave}=await import('../../js/save/saveData.js');
const {makePortableExport,parsePortableImport}=await import('../../js/save/portableSave.js');
const {pinhaoWindow}=await import('../../js/data/calendar.js');
const {regionCode}=await import('../../js/world/regions.js');
const {travelOffer,prepareTravel}=await import('../../js/game/regionTravel.js');
const reopen=(world,save)=>new Session({world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save,deferBindings:true});
let w,old;
if(process.env.OLD_TEST_SAVE){
 old=(await parsePortableImport(new Uint8Array(fs.readFileSync(process.env.OLD_TEST_SAVE)))).data;
 w=await generateWorld(parseCode(old.code).code);assert.equal(worldFingerprint(w),old.fingerprint);
}else{
 G.hideCanoe();G.makeBuiltCanoe(G.boat.x,G.boat.y,false,true,true);
 Object.assign(G.canoe,{built:true,reinforced:true,sailboat:true,max:180000,dur:175000,broken:false,repairs:0});
 Object.assign(G.boat,{state:'sailing',hasPaddle:true,cabin:false,dir:6});
 Object.assign(G.items,{remo:1,madeira:50,corda:20,cabaca_cheia:8,cabaca:3,peixe_assado:15,machado_ferro:1,vara:1,kit_bancada:1,kit_fogueira:1});
 G.ensureDur();G.vitals.energy=100;
 let offer;for(let y=160;y<12640;y+=32){Object.assign(G.boat,{x:100,y});Object.assign(G.player,{x:100,y});offer=travelOffer(G,'O');if(offer&&!offer.blocked)break;}
 assert.ok(offer&&!offer.blocked);G.regionAtlas.reveal(G.player.x,G.player.y,G.clock.minutes);
 const staged=await prepareTravel(G.serialize(),offer,{generate:generateWorld});w=staged.world;old=staged.save;
}
const S=reopen(w,old);assert.equal(S.regionAtlas.active,'O');S.boat.state='moored';S.boat.cabin=false;
S.clock.setMinutes(41*1440+720);S.applyCalendar();S.activeHand=null;
Object.assign(S.items,{machado_ferro:1,kit_fogueira:1,madeira:50});S.ensureDur();
let tree,spot;const near=[];
for(const t of S.seasons.pinhaos){
 if(!t.pinhaoN)continue;
 for(const [dx,dy] of [[0,24],[24,0],[-24,0],[0,-24]]){
  const x=t.x+dx,y=t.y+dy;if(!S.footFreeOnLand(x,y))continue;
  Object.assign(S.player,{x,y,facing:dy===24?'up':dy===-24?'down':dx===24?'left':'right'});
  if(S.interaction.update(S.player,S.index)!==t)continue;
  const n=S.index.near(x-180,y-100,x+180,y+100,[]).filter(o=>o.pinhaoN).length;
  const occluded=S.index.near(x-70,y-45,x+70,y+155,[]).some(o=>o.y>y&&o.bounds.x<x+8&&o.bounds.x+o.bounds.w>x-8&&o.bounds.y<y-12&&o.bounds.y+o.bounds.h>y-25&&o.type.startsWith('tree_'));
  near.push({t,x,y,facing:S.player.facing,n:n-(occluded?100:0)-(dy===24?0:1)});
 }
}
near.sort((a,b)=>b.n-a.n);assert.ok(near.length);tree=near[0].t;spot=near[0];assert.ok(w.coldFlora[tree.id]);
Object.assign(S.player,{x:spot.x,y:spot.y,facing:spot.facing});S.interaction.update(S.player,S.index);assert.equal(S.interaction.target,tree);S.regionAtlas.reveal(spot.x,spot.y,S.clock.minutes);
S.state.toast=null;S.camera.snapTo(...S.camTarget(),S.renderer.width,S.renderer.height);S.render();
const snap=JSON.parse(JSON.stringify(S.serialize()));assert.ok(validateSave(snap).ok,validateSave(snap).error);
assert.deepEqual(Object.keys(snap.atlas.regions).sort(),['C','O']);
const portable=await makePortableExport(snap);assert.deepEqual((await parsePortableImport(portable.bytes)).data,snap);
if(process.env.EXPORT_TEST_SAVE){fs.writeFileSync(process.env.EXPORT_TEST_SAVE,portable.bytes);await shot('perdido_044b_araucarias');}
const action=S.actionFor(tree);assert.equal(action.kind,'pinhao');const before=S.items.pinhao||0;
S.fieldAction();assert.ok(S.items.pinhao>=before+2);assert.equal(tree.pinhaoN,0);assert.ok(S.objects.includes(tree));assert.ok(S.delta.harvested(tree.id,pinhaoWindow(42)));assert.ok(S.skills.journal.includes('pinhao'));
const n=S.items.pinhao;S.fieldActionWith(tree,action);assert.equal(S.items.pinhao,n);
const f=S.fires.add(spot.x,spot.y,180);f.lit=true;const roast=S.fireOptions(f).find(o=>o.item==='pinhao');assert.ok(roast);
S.fireAct(f,roast);assert.equal(S.items.pinhao,n-1);assert.equal(S.items.pinhao_assado,1);
const saved=JSON.parse(JSON.stringify(S.serialize()));assert.ok(validateSave(saved).ok,validateSave(saved).error);const loaded=reopen(w,saved),again=loaded.objects.find(o=>o.id===tree.id);
assert.ok(again);assert.equal(again.pinhaoN,0);assert.equal(loaded.items.pinhao_assado,1);
loaded.clock.setMinutes(153*1440+720);loaded.applyCalendar();assert.ok(again.pinhaoN>0);
loaded.activeHand='machado_ferro';assert.equal(loaded.actionFor(again).kind,'hit');
for(const g of [G,S,loaded]){g.terminal.dispose();g.cmd.dispose();}
console.log('OK | save anterior, flora e colheita sazonal, resistência a ação repetida, preparo, reload e seleção do machado',w.coldFloraInfo);
