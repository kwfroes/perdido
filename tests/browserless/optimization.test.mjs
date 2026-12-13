import assert from 'node:assert/strict';
import {abstractAgents} from '../../js/save/agentState.js';
import {advanceSociety,applySocietyChange} from '../../js/systems/villageSociety.js';
import {validateSave} from '../../js/save/saveData.js';
process.env.W ||= '800';process.env.H ||= '450';process.env.CODE ||= 'V3-E-1808-1997';
const {G,step,tap}=await import('./harness.mjs');
G.touchMode=true;G.setWater(false);
G.zoom(-1);step(2);G.zoom(+1); // testa aproximar e voltar à vista original
step(90);
assert.equal(G.ground.cache.size<=G.ground.max,true);
assert(G.ground.max<64);
const built=G.ground.built;step(30);assert.equal(G.ground.built,built);
tap('F3');step(3);assert(G.agentNav.stats.units<=128);
const v=G.villages[0];assert(v);
const initial=G.npcs.length;
const start=G.clock.minutes, min={food:100,water:100},last={}, counts={critical:0,total:0};
G._npcActive.clear();G.agentPhysics.clear();G.player.x=G.world.start.x;G.player.y=G.world.start.y;
for(let hour=1;hour<=168;hour++){
 G.clock.setMinutes(start+hour*60);
 G.weather.force=hour>=48&&hour<54?'storm':'clear';G.weather.update(G.clock.minutes,0);
 abstractAgents(G,60,{forceNpc:true});
 for(const v of G.villages){advanceSociety(G,v,G.clock.minutes);applySocietyChange(G,v,G.clock.minutes,{absent:true});
   for(const k of ['food','water']){assert(Number.isFinite(v.pantry[k])&&v.pantry[k]>=0&&v.pantry[k]<=100);min[k]=Math.min(min[k],v.pantry[k]);}
   last[v.isle]={food:v.pantry.food,water:v.pantry.water,residents:v.residents};
 }
 for(const n of G.npcs)if(!n.departed){const {hunger,thirst}=n.mind.needs;assert(hunger>=0&&hunger<=100&&thirst>=0&&thirst<=100);counts.total++;if(hunger>=85||thirst>=85)counts.critical++;}
}
assert.equal(new Set(G.npcs.map(n=>n.id)).size,G.npcs.length);
assert(validateSave(G.serialize()).ok);
assert(counts.critical/counts.total<.02,'carência crítica persistente');
assert(Object.values(last).every(v=>v.food>0&&v.water>0),'estoques não se recuperaram');
console.log(JSON.stringify({world:G.world.code,viewport:[G.renderer.width,G.renderer.height],chunks:G.ground.cache.size,limit:G.ground.max,initial,min,last,critical:counts.critical,total:counts.total}));
// Renderização real em Canvas, sem centenas de quadros acumulados pelo
// backend skia-canvas. Preserva terreno e a transição de subida/recuo.
assert(G.floodReady());const terrain=G.world.terrain;
G.river.flooded=true;G.floodFade(3);G.render();
assert.equal(G._fa,1);assert(G.floodGround.cache.size>0);
G.river.flooded=false;G.floodFade(2);G.render();
assert(G._fa>0&&G.floodGround.cache.size>0);
G.floodFade(4);assert.equal(G._fa,0);assert.equal(G.floodGround.cache.size,0);
assert.equal(G.world.terrain,terrain);G.render();
console.log('OK | cheia desenhada, recuo gradual e cache liberado');
