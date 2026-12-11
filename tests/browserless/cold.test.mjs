import assert from 'node:assert/strict';
import fs from 'node:fs';
process.env.CODE='V5-E-1808-1997';process.env.W='960';process.env.H='540';
const {G,shot}=await import('./harness.mjs');
const {Session}=await import('../../js/game/session.js');
const {generateWorld}=await import('../../js/world/index.js');
const {regionCode}=await import('../../js/world/regions.js');
const {travelOffer,prepareTravel}=await import('../../js/game/regionTravel.js');
const {validateSave}=await import('../../js/save/saveData.js');
const {makePortableExport,parsePortableImport}=await import('../../js/save/portableSave.js');
const reopen=(world,save)=>new Session({world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save,deferBindings:true});
G.hideCanoe();G.makeBuiltCanoe(G.boat.x,G.boat.y,false,true,true);
Object.assign(G.canoe,{built:true,reinforced:true,sailboat:true,max:180000,dur:175000,broken:false,repairs:0});
Object.assign(G.boat,{state:'sailing',hasPaddle:true,cabin:false,dir:6});
Object.assign(G.items,{remo:1,madeira:50,corda:20,cabaca_cheia:8,cabaca:3,peixe_assado:15,machado_ferro:1,vara:1,kit_bancada:1,kit_fogueira:1});
G.ensureDur();G.vitals.energy=100;G.vitals.water=100;G.vitals.hunger=100;
let offer;for(let y=160;y<12640;y+=32){Object.assign(G.boat,{x:100,y});Object.assign(G.player,{x:100,y});offer=travelOffer(G,'O');if(offer&&!offer.blocked)break;}
assert.ok(offer&&!offer.blocked);assert.equal(offer.plan.code,regionCode(G.world.code,'O'));G.regionAtlas.reveal(G.player.x,G.player.y,G.clock.minutes);
const staged=await prepareTravel(G.serialize(),offer,{generate:generateWorld});
const S=reopen(staged.world,staged.save);assert.equal(S.regionAtlas.active,'O');assert.ok(S.world.coldInfo.snow);assert.ok(S.caveList.length>=4);
const w=S.world,b=S.boat;let coast;
outer:for(let y=10;y<390;y++)for(let x=10;x<390;x++){
 const i=y*w.W+x;if(w.cold[i]!==1)continue;
 const px=x*32+16,py=y*32+24;if(!S.footFreeOnLand(px,py))continue;
 for(let dy=-6;dy<=6;dy++)for(let dx=-6;dx<=6;dx++){if(Math.hypot(dx,dy)>4)continue;const bx=px+dx*32,by=py+dy*32;if(!b.fits(bx,by))continue;
  Object.assign(b,{x:bx,y:by});const land=b.landingPoint((xx,yy)=>S.footFreeOnLand(xx,yy));if(!land||w.cold[Math.floor((land.y-1)/32)*w.W+Math.floor(land.x/32)]!==1)continue;coast={x:land.x,y:land.y,bx,by};break outer;
 }
}
assert.ok(coast);Object.assign(b,{x:coast.bx,y:coast.by,state:'moored',cabin:false});Object.assign(S.player,{x:coast.x,y:coast.y});
let snow=null,best=Infinity;
for(let i=0;i<w.cold.length;i++)if(w.cold[i]===4){const x=i%w.W*32+16,y=Math.floor(i/w.W)*32+24,d=Math.hypot(x-coast.x,y-coast.y);if(d<best&&S.footFreeOnLand(x,y)){snow={x,y};best=d;}}
assert.ok(snow);
const reveal=q=>S.regionAtlas.reveal(q.x,q.y,S.clock.minutes);reveal(coast);
// Deixar um corredor explorado como cenário de teste, não o mundo inteiro.
for(let f=0;f<=1;f+=.05)reveal({x:coast.x+(snow.x-coast.x)*f,y:coast.y+(snow.y-coast.y)*f});reveal(snow);
S.state.toast=null;
S.camera.snapTo(...S.camTarget(),S.renderer.width,S.renderer.height);S.render();
const coastal=JSON.parse(JSON.stringify(S.serialize()));assert.ok(validateSave(coastal).ok,validateSave(coastal).error);
if(process.env.EXPORT_COAST_SAVE){fs.writeFileSync(process.env.EXPORT_COAST_SAVE,(await makePortableExport(coastal)).bytes);await shot('perdido_044a_costa');}
Object.assign(S.player,snow);S.camera.snapTo(...S.camTarget(),S.renderer.width,S.renderer.height);S.render();
const snap=JSON.parse(JSON.stringify(S.serialize()));assert.ok(validateSave(snap).ok,validateSave(snap).error);
assert.deepEqual(Object.keys(snap.atlas.regions).sort(),['C','O']);assert.ok(snap.atlas.archives.C);assert.match(snap.atlas.regions.O.chart,/g/);
const portable=await makePortableExport(snap);assert.deepEqual((await parsePortableImport(portable.bytes)).data,snap);
const loaded=reopen(w,snap);assert.equal(loaded.regionAtlas.active,'O');assert.equal(loaded.player.x,snow.x);assert.equal(loaded.player.y,snow.y);assert.deepEqual(loaded.regionAtlas.charts.O,S.regionAtlas.charts.O);
if(process.env.EXPORT_TEST_SAVE){fs.writeFileSync(process.env.EXPORT_TEST_SAVE,portable.bytes);await shot('perdido_044a_neve');}
for(const g of [G,S,loaded]){g.terminal.dispose();g.cmd.dispose();}
console.log('OK | travessia V5, cenário frio, cavernas e atlas C/O, save portátil e recarga',w.coldInfo,coast,snow);
