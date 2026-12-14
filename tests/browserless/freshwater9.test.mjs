import assert from 'node:assert/strict';
import {FRESH,AQUATIC_PLANT,freshwaterAt} from '../../js/world/freshwater.js';
import {WATER_KIND as WK} from '../../js/world/constants.js';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
import {makePortableExport,parsePortableImport} from '../../js/save/portableSave.js';
process.env.CODE=process.env.CODE||'V9-E-1808-1997';process.env.W='1000';process.env.H='650';
const {G,step,shot,tap}=await import('./harness.mjs');
const w=G.world,p=G.player;
const point=(x,y)=>({x:x*32+16,y:y*32+22});
const isLake=i=>w.waterKind[i]===WK.LAKE;
const plants=w.freshwaterPlants;assert(plants);
let best=null,score=-1;
// Escolhe margem seca próxima a vegetação e espaço aberto para água doce.
for(let y=8;y<w.H-8;y++)for(let x=8;x<w.W-8;x++){
 const i=y*w.W+x;if(!(w.freshwater[i]&FRESH.BANK)||!G.footFreeOnLand(point(x,y).x,point(x,y).y))continue;
 if(![i-1,i+1,i-w.W,i+w.W].some(isLake))continue;
 let count=0;for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const j=i+dy*w.W+dx;count+=plants[j]===AQUATIC_PLANT.PAD||plants[j]===AQUATIC_PLANT.FLOWER?2:plants[j]?1:0;}
 if(count>score){score=count;best=point(x,y);}
}
assert(best&&score>0);
Object.assign(p,best);G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);G.vitals.water=40;step(4);
assert(G.footFreeOnLand(p.x,p.y));assert(freshwaterAt(w,p.x,p.y)&FRESH.BANK);
if(process.env.FRESH_SHOT)await shot('V9-Lago-Vegetacao',process.env.FRESH_SHOT);
// Testa recarga em margem vegetada, mesma coordenada e máscara derivada do mundo.
let save=JSON.parse(JSON.stringify(G.serialize()));assert(validateSave(save).ok);
const packed=await makePortableExport(save);assert.deepEqual((await parsePortableImport(packed.bytes)).data,save);
const restored=new Session({world:w,assets:G.assets,renderer:G.renderer,input:G.input,save,deferBindings:true});
assert.equal(restored.player.x,save.player.x);assert.equal(restored.player.y,save.player.y);assert.equal(restored.fingerprint,save.fingerprint);assert.equal(restored.vitals.water,save.vitals.water);restored.terminal.dispose();restored.cmd.dispose();
// Água profunda não permite andar; vau permanece na cintura, sem plantas.
const deep=w.freshwater.findIndex((f,i)=>(f&FRESH.DEEP)&&w.waterKind[i]===WK.RIVER&&G.depth[i]>=6);
assert(deep>=0);const q=point(deep%w.W,Math.floor(deep/w.W));assert(G.waterDepthAt(q.x,q.y)>=6);assert(!G.footFreeOnLand(q.x,q.y));assert(G.boat.fits(q.x,q.y,false,false));assert(G.boat.fits(q.x,q.y,true,true));
const ford=w.freshwater.findIndex(f=>f&FRESH.FORD);assert(ford>=0);assert.equal(plants[ford],0);const v=point(ford%w.W,Math.floor(ford/w.W));assert.equal(G.waterDepthAt(v.x,v.y),2);
if(process.env.FRESH_SHOT){
 let bank=null,rank=-1;
 for(let y=8;y<w.H-8;y++)for(let x=8;x<w.W-8;x++){
  const i=y*w.W+x,pos=point(x,y);
  if(!(w.freshwater[i]&FRESH.BANK)||!G.footFreeOnLand(pos.x,pos.y)||![i-1,i+1,i-w.W,i+w.W].some(j=>w.waterKind[j]===WK.RIVER&&!w.brackish[j]))continue;
  let deepCount=0;
  for(let dy=-6;dy<=6;dy++)for(let dx=-6;dx<=6;dx++){const j=i+dy*w.W+dx;if(w.waterKind[j]===WK.RIVER&&G.depth[j]>=5)deepCount++;}
  if(deepCount>rank){rank=deepCount;bank=pos;}
 }
 assert(bank&&rank>0);Object.assign(p,bank);G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);step(3);await shot('V9-Rio-Largo',process.env.FRESH_SHOT);
}
console.log('OK | V9 sessão: camada visual, margem de lago, save portátil, recarga, rio profundo e vau preservado.');
