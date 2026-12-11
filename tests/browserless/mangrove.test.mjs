// Cenário reproduzível para verificar o atlas, água salobra e travessia.
import assert from 'node:assert/strict';
import fs from 'node:fs';
process.env.CODE='V4-E-1808-1997';process.env.W='960';process.env.H='540';
const {G,shot}=await import('./harness.mjs');
const {Session}=await import('../../js/game/session.js');
const {generateWorld}=await import('../../js/world/index.js');
const {travelOffer,prepareTravel}=await import('../../js/game/regionTravel.js');
const {validateSave}=await import('../../js/save/saveData.js');
const {makePortableExport,parsePortableImport}=await import('../../js/save/portableSave.js');
const reopen=(world,save)=>new Session({world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save,deferBindings:true});
G.hideCanoe();G.makeBuiltCanoe(G.boat.x,G.boat.y,false,true,true);
Object.assign(G.canoe,{built:true,reinforced:true,sailboat:true,max:180000,dur:175000,broken:false,repairs:0});
Object.assign(G.boat,{state:'sailing',hasPaddle:true,cabin:false,dir:4});
Object.assign(G.items,{remo:1,madeira:30,corda:20,cabaca_cheia:8,cabaca:3,peixe_assado:8,machado_ferro:1,vara:1});
G.vitals.energy=100;G.vitals.water=100;G.vitals.hunger=100;
// Explorar uma amostra do bioma central e percorrer o limite sul.
for(let y=12;y<388;y+=4)for(let x=12;x<388;x+=4)if(G.world.mangrove[y*400+x]&&x%12===0&&y%12===0)G.regionAtlas.reveal(x*32+16,y*32+16,G.clock.minutes);
let offer;for(let x=160;x<12640;x+=32){Object.assign(G.boat,{x,y:12700});Object.assign(G.player,{x,y:12700});offer=travelOffer(G,'S');if(offer&&!offer.blocked)break;}
assert.ok(offer&&!offer.blocked,JSON.stringify(offer));
G.regionAtlas.reveal(G.player.x,G.player.y,G.clock.minutes);
const staged=await prepareTravel(G.serialize(),offer,{generate:generateWorld});
const S=reopen(staged.world,staged.save);assert.equal(S.regionAtlas.active,'S');
assert.ok(S.world.mangroveInfo.land>0);
const w=S.world,b=S.boat;
let spot;
// Encontrar margem visível, sem colisão, perto de águas salobras e barco ancorável.
outer:for(let y=10;y<390;y++)for(let x=10;x<390;x++){
 const i=y*400+x;if(w.zone[i]!==2)continue;
 const px=x*32+16,py=y*32+24;if(!S.footFree(px,py))continue;
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(w.brackish[i+dy*400+dx]){
   for(let yy=-4;yy<=4;yy++)for(let xx=-4;xx<=4;xx++){const bx=px+xx*32,by=py+yy*32;if(Math.hypot(xx,yy)>4.5||!b.fits(bx,by))continue;spot={px,py,bx,by,x,y,dx,dy};break outer;}
 }
}
assert.ok(spot,'sem margem acessível');Object.assign(b,{x:spot.bx,y:spot.by,state:'moored',cabin:false});
Object.assign(S.player,{x:spot.px,y:spot.py});
for(let y=spot.y-28;y<=spot.y+28;y+=8)for(let x=spot.x-28;x<=spot.x+28;x+=8)if(x>=0&&y>=0&&x<400&&y<400)S.regionAtlas.reveal(x*32+16,y*32+16,S.clock.minutes);
S.regionAtlas.reveal(spot.px,spot.py,S.clock.minutes);
assert.equal(S.regionAtlas.discovered(spot.x,spot.y),true);
S.camera.snapTo(...S.camTarget(),S.renderer.width,S.renderer.height);S.render();
const snap=JSON.parse(JSON.stringify(S.serialize())),v=validateSave(snap);assert.ok(v.ok,v.error);
assert.deepEqual(Object.keys(snap.atlas.regions).sort(),['C','S']);assert.ok(snap.atlas.archives.C);assert.match(snap.atlas.regions.C.chart,/[bc]/);assert.match(snap.atlas.regions.S.chart,/[bc]/);
const portable=await makePortableExport(snap);assert.deepEqual((await parsePortableImport(portable.bytes)).data,snap);
const loaded=reopen(w,snap);assert.equal(loaded.regionAtlas.active,'S');assert.equal(loaded.boat.state,'moored');assert.equal(loaded.player.x,spot.px);
if(process.env.EXPORT_TEST_SAVE){fs.writeFileSync(process.env.EXPORT_TEST_SAVE,portable.bytes);await shot('perdido_043a_mangue');}
for(const g of [G,S,loaded]){g.terminal.dispose();g.cmd.dispose();}
console.log('OK | V4: save portátil validado, Central e Sul visitadas, sete regiões ocultas; posição',spot,'mapa:',S.regionAtlas.percent('S'));
