import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
import {remember} from '../../js/systems/agentMind.js';
import {workOf} from '../../js/systems/npcWork.js';
process.env.CODE='V5-E-1808-1997';process.env.W='800';process.env.H='450';
const {G}=await import('./harness.mjs');
const v=G.villages[0];assert(v);
let near;for(let dy=-160;dy<=160&&!near;dy+=16)for(let dx=-160;dx<=160&&!near;dx+=16){
 const x=v.x+dx,y=v.y+dy;if(G.footFreeOnLand(x,y))near={x,y};
}
assert(near);Object.assign(G.player,near);G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);
G.clock.setMinutes(5*1440+12*60);G.applyCalendar();G.weather.force='clear';G.weather.update(G.clock.minutes,0);
for(let i=0;i<60;i++)G.update(1/30);
assert(G._npcActive.has(v.isle));
const residents=G.npcs.filter(n=>n.village===v&&n.seen&&!n.departed&&!n._blockedSpawn);
assert(residents.length>=4);const target=residents.find(n=>!n.hidden)||residents[0];
function crisis(){
 for(const n of residents){Object.assign(n.mind.needs,{hunger:10,thirst:98,fatigue:10,social:10});n.mind.carry.water=0;n.mind.goal='routine';n.mind.hold=0;n.mind.plan=null;n.mind.blocked={};n.mind.memory={};n._help=null;n._invite=null;}
 v.pantry.water=0;v.pantry.food=20;
}
crisis();G.weather.force='storm';G.weather.update(G.clock.minutes,0);G.npcStep(1/30);
assert.equal(target.mind.goal,'shelter');assert.notEqual(target.task.place,'water_source');
remember(target.mind,'threat',{x:target.x+16,y:target.y,sense:'vision',kind:'onca',confidence:1},G.clock.minutes,20);
G.npcStep(1/30);assert.equal(target.mind.goal,'safety','segurança vence urgência fisiológica e trovoada');
crisis();G.weather.force='clear';G.weather.update(G.clock.minutes,0);
G.npcStep(1/30);assert.equal(target.mind.goal,'drink');assert.equal(target.task.place,'water_source');
crisis();G.weather.force='rain';G.weather.update(G.clock.minutes,0);
G.npcStep(1/30);assert.equal(target.mind.goal,'drink');assert.equal(target.task.place,'water_source');
// Uma carga essencial já produzida não pode ficar parada porque a rotina
// de chuva moderada foi promovida. A entrega termina em casa.
Object.assign(target.mind.needs,{hunger:10,thirst:10,fatigue:10,social:10});
target.mind.goal='routine';target.mind.hold=0;target.mind.plan=null;
workOf(target).cargo={agua:3};workOf(target).produced+=3;
for(const n of residents)if(n!==target){n.talking=1000;n.mind.goal='routine';n.mind.plan=null;}
G.npcStep(1/30);assert.equal(target.mind.goal,'deliver');assert.equal(target.task.place,'house:'+target.home);
for(let i=0;i<2400&&workOf(target).cargo.agua;i++)G.update(.05);
assert(!workOf(target).cargo.agua,'carga essencial não chegou à despensa');assert.equal(v.pantry.water,3);
for(const n of residents)if(n!==target)n.talking=0;
const times=[],renderTimes=[];let maxNav=0;
for(let i=0;i<300;i++){
 if(i===100||i===200){G.weather.force=i===100?'storm':'clear';G.weather.update(G.clock.minutes,0);}
 const t=performance.now();G.update(1/30);times.push(performance.now()-t);
 maxNav=Math.max(maxNav,G.agentNav.stats.units||0);
 if(i%25===0){const a=performance.now();G.render();renderTimes.push(performance.now()-a);}
 for(const n of residents)for(const x of Object.values(n.mind.needs))assert(Number.isFinite(x)&&x>=0&&x<=100);
 assert(v.pantry.water>=0&&v.pantry.water<=100);
}
assert(maxNav<=128);
const q=JSON.parse(JSON.stringify(G.serialize()));assert(validateSave(q).ok);
const r=new Session({world:G.world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save:q,deferBindings:true});
assert.deepEqual(r.villages.map(v=>v.pantry),G.villages.map(v=>v.pantry));
for(const n of residents)assert.deepEqual(r.npcs.find(x=>x.id===n.id).mind.needs,n.mind.needs);
for(const s of [r,G]){s.terminal.dispose();s.cmd.dispose();}
function p95(x){return +x.sort((a,b)=>a-b)[Math.floor(x.length*.95)].toFixed(2);}
console.log(JSON.stringify({residents:residents.length,frames:times.length,renders:renderTimes.length,updateP95ms:p95(times),renderP95ms:p95(renderTimes),maxNav,viewport:[G.renderer.width,G.renderer.height]}));
console.log('OK | sede, trovoada, ameaça, chuva moderada, recuperação, render e save real.');
