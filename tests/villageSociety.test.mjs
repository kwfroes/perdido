import assert from 'node:assert/strict';
import {societyOf,advanceSociety,applySocietyChange,householdOf,shareFamilyMeal} from '../js/systems/villageSociety.js';
import {donate,trade,tradeQuote} from '../js/systems/villageTrade.js';
import {makeMind} from '../js/systems/agentMind.js';
import {abstractAgents,agentsToJSON,restoreAgents} from '../js/save/agentState.js';
function fixture(){
  const houses=Array.from({length:4},(_,i)=>({door:{x:200+i*64,y:210}}));
  const v={name:'Vila',isle:2,povo:'indigena',x:200,y:200,residents:5,places:{houses},houses,pantry:{food:40,water:40},materials:{fibra:8,corda:5}};
  const g={fingerprint:'week',world:{key:'test',W:400,H:400,T:32},clock:{minutes:0},villages:[v],npcs:[],_npcActive:new Set(),player:{x:3500,y:3500},fauna:{animals:[]},agentPhysics:{bodies:new Map(),remove(){},unreserve(){}},npcTerrain:()=>true,weather:{raining:false}};
  for(const [i,role] of ['lider','guardiao','agricultor','morador','artesao'].entries()){
    const home=i===0?0:i<=2?1:2;g.npcs.push({id:'2:'+i,name:'N'+i,home,slot:i,role,seed:i+123,village:v,x:200,y:200,mind:makeMind(i+123),seen:true});
  }
  societyOf(v,0);return {g,v,s:v.society};
}
{
  const {g,v,s}=fixture(),items={fibra:10,cabaca:1,cabaca_cheia:1,banana_assada:12};v.pantry.food=0;
  assert.equal(donate(v,items,'banana_assada',0).rep,3);assert.equal(v.pantry.food,1);assert.equal(items.banana_assada,11);
  for(let i=0;i<5;i++)assert(donate(v,items,'banana_assada',0).ok);
  assert.equal(s.reputation,8);assert(donate(v,items,'cabaca_cheia',0).ok);assert.equal(items.cabaca,2);assert.equal(items.cabaca_cheia,undefined);
  assert.equal(v.pantry.water,41);assert.equal(s.reputation,8);assert(donate(v,items,'banana_assada',1440).rep>0);
  assert(trade(v,items,'rope',0).ok);assert.equal(items.fibra,7);assert.equal(items.corda,1);assert.equal(v.materials.corda,4);
  s.reputation=25;assert(trade(v,items,'rope',0).ok);assert.equal(items.fibra,5);assert.equal(v.materials.corda,3);
  assert(trade(v,items,'water',0).ok);assert.equal(items.cabaca,1);assert.equal(items.cabaca_cheia,1);assert.equal(v.pantry.water,40);
  v.materials.corda=2;const prev=JSON.stringify([v.materials,items]);assert(!tradeQuote(v,items,'rope',0).ok);assert(!trade(v,items,'rope',0).ok);assert.equal(JSON.stringify([v.materials,items]),prev);
  v.pantry.food=100;assert(!donate(v,items,'banana_assada',0).ok);assert(!donate(v,items,'toString',0).ok);
  console.log('OK | transações reais, cabaça devolvida, reputação limitada, desconto e reservas');
  const [a,b]=g.npcs.slice(1,3);a.task=b.task={type:'family'};a.mind.needs.hunger=b.mind.needs.hunger=60;v.pantry.food=3;
  assert.deepEqual(householdOf(g,a),[b]);assert.equal(shareFamilyMeal({a,b,elapsed:2},780,2),1);assert.equal(v.pantry.food,2);
  assert.equal(shareFamilyMeal({a,b,elapsed:2},780,0),1);assert.equal(v.pantry.food,1);
  a.mind.needs.hunger=b.mind.needs.hunger=60;assert.equal(shareFamilyMeal({a,b,elapsed:2},780,0),0);
  b.home=2;assert.equal(shareFamilyMeal({a,b,elapsed:2},1100,0),0);b.home=1;
  g.clock.minutes=800;const save=JSON.parse(JSON.stringify(agentsToJSON(g)));const fresh=fixture();fresh.g.clock.minutes=800;restoreAgents(fresh.g,save);
  assert.equal(fresh.g.npcs[1]._familyMeal,'1:lunch');assert.equal(fresh.s.reputation,25);
  console.log('OK | refeição familiar, porções reservadas, sem repetição e persistência');
}
{
  const {g,v,s}=fixture();const min={food:100,water:100};let critical=0;
  for(let hour=1;hour<=168;hour++){
    g.clock.minutes=hour*60;g.weather.raining=hour>=48&&hour<54;
    abstractAgents(g,60);advanceSociety(g,v,g.clock.minutes);applySocietyChange(g,v,g.clock.minutes);
    for(const k of ['food','water']){assert(v.pantry[k]>=0&&v.pantry[k]<=100);min[k]=Math.min(min[k],v.pantry[k]);}
    for(const n of g.npcs){assert(n.mind.needs.hunger>=0&&n.mind.needs.hunger<=100);if(Math.max(n.mind.needs.hunger,n.mind.needs.thirst)>=85)critical++;}
  }
  assert.equal(s.history.length,7);assert.equal(s.lastReviewDay,8);assert(s.prosperity>=0&&s.prosperity<=100);
  assert(critical<168*g.npcs.length*.3,'necessidades críticas persistentes: '+critical);
  assert.equal(new Set(g.npcs.map(n=>n.id)).size,g.npcs.length);
  console.log('OK | 168 horas de simulação:',{min,final:v.pantry,critical,prosperity:s.prosperity,residents:v.residents});
}
{
  const {g,v,s}=fixture();g._npcActive.add(v.isle);
  for(const n of g.npcs)n.mind.needs.hunger=n.mind.needs.thirst=20;
  for(let d=1;d<=7;d++){g.clock.minutes=d*1440;advanceSociety(g,v,g.clock.minutes);assert(!applySocietyChange(g,v,g.clock.minutes));}
  assert.equal(s.pending.kind,'arrival');assert.equal(v.residents,5);g._npcActive.clear();assert(applySocietyChange(g,v,g.clock.minutes));assert.equal(v.residents,6);
  const newcomer=g.npcs.at(-1);assert.equal(newcomer.id,'2:m1');assert(newcomer.name);assert.equal(householdOf(g,newcomer).length,0);
  const fresh=fixture();fresh.g.clock.minutes=g.clock.minutes;restoreAgents(fresh.g,JSON.parse(JSON.stringify(agentsToJSON(g))));
  assert.equal(fresh.g.npcs.at(-1).id,newcomer.id);assert.equal(fresh.g.npcs.at(-1).name,newcomer.name);assert.equal(fresh.v.residents,6);
  v.pantry.food=v.pantry.water=0;
  for(let d=8;d<=14;d++){g.clock.minutes=d*1440;advanceSociety(g,v,g.clock.minutes);applySocietyChange(g,v,g.clock.minutes);}
  assert.equal(v.residents,5);assert(g.npcs.some(n=>n.departed));assert(g.npcs.slice(0,2).every(n=>!n.departed));
  const fresh2=fixture();fresh2.g.clock.minutes=g.clock.minutes;restoreAgents(fresh2.g,JSON.parse(JSON.stringify(agentsToJSON(g))));
  assert.equal(fresh2.v.residents,5);assert.equal(fresh2.g.npcs.find(n=>n.departed).id,g.npcs.find(n=>n.departed).id);
  console.log('OK | chegada, saída, proteção de líder/guardião, alteração apenas fora de vista e save');
}
{
  const {g,v,s}=fixture();g.npcs=g.npcs.filter(n=>[0,1,4].includes(n.slot));v.residents=3;v.pantry.food=0;v.pantry.water=9;
  for(let d=1;d<=7;d++){g.clock.minutes=d*1440;advanceSociety(g,v,g.clock.minutes);applySocietyChange(g,v,g.clock.minutes);}
  assert.equal(g.npcs[2].role,'agricultor');assert.equal(g.npcs[2].id,'2:4');
  console.log('OK | mudança de profissão sem trocar identidade');
}
