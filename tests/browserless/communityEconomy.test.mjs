import assert from 'node:assert/strict';
import {generateWorld} from '../../js/world/index.js';
import {parseCode} from '../../js/world/seed.js';
import {REGIONS,regionCode} from '../../js/world/regions.js';
import {Session} from '../../js/game/session.js';
import {abstractAgents} from '../../js/save/agentState.js';
import {advanceSociety} from '../../js/systems/villageSociety.js';
import {siteCapacity} from '../../js/systems/npcWork.js';
import {validateSave} from '../../js/save/saveData.js';
process.env.CODE='V7-E-1808-1997';process.env.W='800';process.env.H='450';
const {G}=await import('./harness.mjs');
const open=(world,save)=>new Session({world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save,deferBindings:true});
const close=g=>{g.terminal.dispose();g.cmd.dispose();};
const root=process.env.ECONOMY_ROOT||'V7-E-1808-1997';
const days=Number(process.env.ECONOMY_DAYS||112);
const regions=process.env.ECONOMY_REGIONS?REGIONS.filter(r=>process.env.ECONOMY_REGIONS.split(',').includes(r.id)):REGIONS;
const report=[];
for(const r of regions){
 const w=await generateWorld(parseCode(regionCode(root,r.id)).code),g=open(w);
 g.fauna.animals=[];g._npcActive.clear();g.weather.force=null;
 const start=g.clock.minutes,rows=g.villages.map(v=>({v,food0:0,water0:0,criticalFood:0,criticalWater:0,personHours:0,maxReserve:0,dryReserve:null}));
 for(let h=1;h<=days*24;h++){
  g.clock.minutes=start+h*60;abstractAgents(g,60,{forceNpc:true});
  for(const q of rows){
   const v=q.v,ns=g.npcs.filter(n=>n.village===v&&!n.departed);
   if(h%24===0)advanceSociety(g,v,g.clock.minutes); // população fixa para isolar economia
   q.food0+=+(v.pantry.food===0);q.water0+=+(v.pantry.water===0);
   q.criticalFood+=ns.filter(n=>n.mind.needs.hunger>=85).length;
   q.criticalWater+=ns.filter(n=>n.mind.needs.thirst>=85).length;q.personHours+=ns.length;
   const reserve=v.workSites?.water_source?.units||0;
   q.maxReserve=Math.max(q.maxReserve,reserve);
   if(h===56*24)q.dryReserve=Math.round(reserve);
   assert(v.pantry.food>=0&&v.pantry.food<=100&&v.pantry.water>=0&&v.pantry.water<=100);
   assert(reserve>=0&&reserve<=siteCapacity(v,'water_source')+1e-8);
  }
 }
 const save=JSON.parse(JSON.stringify(g.serialize()));assert(validateSave(save).ok);
 const loaded=open(w,save);
 for(const q of rows){const v=q.v,b=loaded.villages.find(x=>x.isle===v.isle);
  assert.deepEqual(b.pantry,v.pantry);assert.deepEqual(b.workSites,v.workSites);
  const row={region:r.id,isle:v.isle,biome:v.ecology.biome,source:v.ecology.water,n:v.residents,food0:q.food0,water0:q.water0,hunger:+(100*q.criticalFood/q.personHours).toFixed(2),thirst:+(100*q.criticalWater/q.personHours).toFixed(2),maxReserve:Math.round(q.maxReserve),dryReserve:q.dryReserve,prosperity:v.society.prosperity};report.push(row);console.log(JSON.stringify(row));
 }
 close(loaded);close(g);
}
assert(report.length);if(days===112&&root==='V7-E-1808-1997'){assert(report.every(x=>x.thirst<1&&x.hunger<1));if(regions===REGIONS)assert.equal(report.length,11);}console.log('OK | simulação de '+days+' dias, '+report.length+' comunidades, reservas e saves.');
