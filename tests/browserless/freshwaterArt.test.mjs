import assert from 'node:assert/strict';
import {freshwaterPlantAt,nearFreshwaterPlant,AQUATIC_PLANT} from '../../js/world/freshwater.js';
import {validateSave} from '../../js/save/saveData.js';
process.env.CODE=process.env.CODE||'V9-E-1808-1997';process.env.W=process.env.W||'960';process.env.H=process.env.H||'540';
const {G,step,shot,tap}=await import('./harness.mjs');
const p=G.player,w=G.world,before=G.fingerprint;
assert.equal(before,'68a05008');
assert.equal(G.assets.freshwaterPlants.width,256);assert.equal(G.assets.freshwaterPlants.height,32);
let selected=null;
outer:for(let i=0;i<w.freshwaterPlants.length;i++){
 if(![AQUATIC_PLANT.PAD,AQUATIC_PLANT.FLOWER].includes(w.freshwaterPlants[i]))continue;
 const q=freshwaterPlantAt(w,i);
 for(const [fx,fy,facing] of [[1,0,'right'],[-1,0,'left'],[0,1,'down'],[0,-1,'up']]){
  const x=q.x-fx*29,y=q.y-fy*29;
  if(!G.footFreeOnLand(x,y))continue;
  Object.assign(p,{x,y,facing,swimming:false,wading:false,inWater:false});G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);
  G.vitals.water=40;step(2);
  const target=G.interaction.target;
  if(target?.pseudo==='water'&&target.opts.some(o=>o.op==='plant')&&target.opts.some(o=>o.op==='drink')){selected=target;break outer;}
 }
}
assert(selected,'uma margem permite observar a planta sem perder o acesso à água');
const chosen=selected.opts.find(o=>o.op==='plant').t;
assert.equal(nearFreshwaterPlant(w,p).plantIndex,chosen.plantIndex);
if(process.env.ART_SHOT)await shot('V9-Ninfeias',process.env.ART_SHOT);
const items=JSON.stringify(G.items);tap('KeyE');assert(G.menu.open);
const index=G.menu.opts.findIndex(o=>o.label===chosen.label);assert(index>=0);G.menu.choose(index);
assert(G.dialog.isOpen);assert.equal(G.dialog.title,chosen.name);assert.equal(JSON.stringify(G.items),items);
if(process.env.ART_SHOT){G.dialog.shown=G.dialog.text.length;step(1);await shot('V9-Observacao-Ninfeia',process.env.ART_SHOT);}
G.dialog.close();step(1);tap('KeyE');assert(G.menu.open);const drink=G.menu.opts.findIndex(o=>o.label==='Beber água');assert(drink>=0);
const old=G.vitals.water;G.menu.choose(drink);assert(G.vitals.water>old);
assert.equal(G.fingerprint,before);assert(validateSave(JSON.parse(JSON.stringify(G.serialize()))).ok);
G.terminal.dispose();G.cmd.dispose();
console.log('OK | atlas real, planta percebida, descrição por E, hidratação preservada e save/fingerprint.');
