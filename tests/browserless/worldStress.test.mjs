import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {generateWorld} from '../../js/world/index.js';
import {parseCode} from '../../js/world/seed.js';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
import {abstractAgents} from '../../js/save/agentState.js';
import {advanceSociety,applySocietyChange} from '../../js/systems/villageSociety.js';
import {cargoCount} from '../../js/systems/npcWork.js';
process.env.CODE='V5-E-1808-1997';process.env.W='800';process.env.H='450';process.env.WEATHER='auto';
const {G}=await import('./harness.mjs');
const codes=(process.env.WORLD_STRESS_CODES||'V5-E-1808-1997,V5-E-QA-0001').split(',');
const startDay=Number(process.env.WORLD_STRESS_START_DAY||1),days=Number(process.env.WORLD_STRESS_DAYS||30);
assert(Number.isInteger(startDay)&&startDay>=1&&Number.isInteger(days)&&days>=1&&days<=112);
const open=(world,save=null)=>new Session({world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save,deferBindings:true});
const close=s=>{s.terminal.dispose();s.cmd.dispose();};
function invariants(s){
 const ids=s.npcs.map(n=>n.id);assert.equal(ids.length,new Set(ids).size,'moradores duplicados');
 const fauna=s.fauna.animals.map(a=>a.id);assert.equal(fauna.length,new Set(fauna).size,'fauna duplicada');
 for(const v of s.villages){for(const k of ['food','water'])assert(Number.isFinite(v.pantry[k])&&v.pantry[k]>=0&&v.pantry[k]<=100);}
 for(const n of s.npcs)if(!n.departed){for(const x of Object.values(n.mind.needs))assert(Number.isFinite(x)&&x>=0&&x<=100);assert(cargoCount(n)<=3);}
}
function snapshot(s){const q=JSON.parse(JSON.stringify(s.serialize()));const v=validateSave(q);assert(v.ok,v.error);return q;}
for(const code of codes){
 const world=code===G.world.code?G.world:await generateWorld(parseCode(code).code);
 let s=open(world);assert(s.villages.length>0);
 if(startDay>1){s.clock.setMinutes((startDay-1)*1440+s.clock.minutes);s.applyCalendar();for(const v of s.villages){v.society.lastDay=startDay;v.society.lastReviewDay=startDay;}}
 const start=s.clock.minutes,dayStats=[],counts={critical:0,total:0};let minFood=100,minWater=100,nightRainHours=0,ms=[];
 const n0=s.npcs.length,v0=s.villages[0];let near;
 for(let dy=-160;dy<=160&&!near;dy+=16)for(let dx=-160;dx<=160&&!near;dx+=16){const x=v0.x+dx,y=v0.y+dy;if(s.footFreeOnLand(x,y))near={x,y}}
 assert(near);Object.assign(s.player,near);s.camera.snapTo(...s.camTarget(),s.renderer.width,s.renderer.height);
 // Sessão detalhada curta: chuva, trovoada, noite, recuperação. Mede apenas update(),
 // sem render, em máquina de QA; não é um benchmark de FPS de Android.
 let maxUnits=0,maxActive=0;
 for(let i=0;i<360;i++){
  if(i===0||i===120||i===240){s.weather.force=['clear','storm','clear'][i/120];s.clock.setMinutes(start+(i===120?13*60:0)+i/120*1440);s.applyCalendar();}
  const t=performance.now();s.update(1/30);ms.push(performance.now()-t);
  maxUnits=Math.max(maxUnits,s.agentNav.stats.units||0);maxActive=Math.max(maxActive,s._npcActive.size);
  if(i%120===119){invariants(s);snapshot(s);}
 }
 assert(maxUnits<=128);assert(maxActive>0,'nenhuma vila ativa');
 s.weather.force=process.env.WORLD_STRESS_WEATHER||null;s._npcActive.clear();s.agentPhysics.clear();
 Object.assign(s.player,world.start);s.camera.snapTo(...s.camTarget(),s.renderer.width,s.renderer.height);
 const t0=s.clock.minutes;
 for(let h=1;h<=days*24;h++){
  s.clock.setMinutes(t0+h*60);s.weather.update(s.clock.minutes,0);if(s.weather.raining&&s.clock.isNight)nightRainHours++;
  abstractAgents(s,60,{forceNpc:true});
  for(const v of s.villages){advanceSociety(s,v,s.clock.minutes);applySocietyChange(s,v,s.clock.minutes,{absent:true});minFood=Math.min(minFood,v.pantry.food);minWater=Math.min(minWater,v.pantry.water);}
  for(const n of s.npcs)if(!n.departed){counts.total++;if(Math.max(n.mind.needs.hunger,n.mind.needs.thirst)>=85)counts.critical++;}
  if(h%24===0){invariants(s);dayStats.push({day:h/24,food:Math.min(...s.villages.map(v=>v.pantry.food)),water:Math.min(...s.villages.map(v=>v.pantry.water)),residents:s.npcs.filter(n=>!n.departed).length});}
  if(h%240===0){const before=snapshot(s),next=open(world,before);invariants(next);assert.deepEqual(next.npcs.map(n=>n.id).sort(),s.npcs.map(n=>n.id).sort(),'identidades após recarga');assert.deepEqual(next.villages.map(v=>v.pantry),s.villages.map(v=>v.pantry),'estoques após recarga');close(s);s=next;s.weather.force=process.env.WORLD_STRESS_WEATHER||null;}
 }
 const p=ms.sort((a,b)=>a-b),row={code,startDay,days,villages:s.villages.length,initialNpcs:n0,finalNpcs:s.npcs.length,finalResidents:s.npcs.filter(n=>!n.departed).length,minFood,minWater,critical:counts.critical,total:counts.total,nightRainHours,maxUnits,maxActive,updateMs:{p50:+p[Math.floor(p.length*.5)].toFixed(2),p95:+p[Math.floor(p.length*.95)].toFixed(2),max:+p.at(-1).toFixed(2)},dayStats};
 console.log(JSON.stringify(row));close(s);
}
console.log('OK | '+days+' dias/seed, recargas a cada 10 dias, estoques, necessidades, identidades e orçamento de rota.');
