import assert from 'node:assert/strict';
import {restoreWork,workOf,cargoCount,workTask,condition,produce,canProduce,canDeliver,deliver,repairWork,collectForNeed,restoreVillageWork,abstractWork} from '../js/systems/npcWork.js';
import {makeMind} from '../js/systems/agentMind.js';
import {agentsToJSON,restoreAgents,abstractAgents} from '../js/save/agentState.js';
const v={isle:1,residents:10,pantry:{food:15,water:20}},n={id:'1:0',seed:2,role:'agricultor',village:v,seen:true,x:120,y:130,mind:makeMind(2)},p={id:'1:1',seed:3,role:'pescador',village:v};
assert(produce(n,'farm',0));assert(produce(n,'farm',0));assert(produce(n,'farm',0));assert(!produce(n,'farm',0));assert.equal(v.pantry.food,15);assert.equal(cargoCount(n),3);assert.equal(condition(n,'farm'),64);
assert.equal(deliver(n),3);assert.equal(v.pantry.food,18);assert.equal(deliver(n),0);assert.equal(cargoCount(n),0);
console.log('OK | coleta finita, carga limitada, entrega sem duplicação');
assert(produce(p,'fishing_spot',0));v.pantry.food=100;assert(!canDeliver(p));assert.equal(deliver(p),0);assert.equal(cargoCount(p),1);v.pantry.food=99;assert.equal(deliver(p),1);assert.equal(v.pantry.food,100);
console.log('OK | despensa cheia preserva carga e deposita só espaço livre');
const other={role:'agricultor',village:v};for(let i=0;i<5;i++)assert(collectForNeed(other,'farm',0));assert(!collectForNeed(n,'farm',0));assert(collectForNeed(n,'farm',90));assert(!collectForNeed(other,'farm',90));
console.log('OK | fonte compartilhada se esgota inclusive para consumo próprio e renova com o relógio');
workOf(n).tools.enxada_pedra=4;v.pantry.water=20;v.pantry.food=20;const routine={type:'work',place:'farm'};
assert.equal(workTask(n,routine,100).type,'repair');assert(!canProduce(n,'farm',100));repairWork(n,3);assert.equal(workTask(n,routine,100).type,'repair');repairWork(n,20);assert.equal(workTask(n,routine,100).place,'farm');assert.equal(condition(n,'farm'),100);
v.pantry.water=1;assert.equal(workTask(n,routine,100).place,'water_source');assert.equal(workTask(n,{type:'social',place:'meeting_area'},100).type,'social');
console.log('OK | desgaste, manutenção completa, escassez altera trabalho mas não lazer');
const artisan={role:'artesao',village:v};assert.equal(workTask(artisan,{type:'work',place:'workbench'},100).place,'hunting_area');assert(!produce(artisan,'workbench',100));assert(produce(artisan,'fiber',100));assert.equal(deliver(artisan),1);assert(produce(artisan,'workbench',100));assert.equal(v.materials.fibra,0);assert.equal(v.materials.corda,0);assert.equal(deliver(artisan),1);assert.equal(v.materials.corda,1);
console.log('OK | artesão coleta fibra, deposita, consome fibra e fabrica corda em lote');
assert(produce(n,'water_source',100));const g={fingerprint:'work',world:{W:100,H:100,T:32},npcs:[n],villages:[v],clock:{minutes:100},npcTerrain:()=>true,fauna:{animals:[]}};
const snapshot=JSON.parse(JSON.stringify(agentsToJSON(g)));n.work=undefined;v.materials={};v.workSites={};restoreAgents(g,snapshot);assert.equal(cargoCount(n),1);assert.equal(v.materials.corda,1);assert.equal(v.workSites.water_source.units,13);assert.equal(condition(n,'water_source'),88);
const bad=restoreWork({cargo:{agua:999,mandioca:999,illegal:20},tools:{enxada_pedra:-1,evil:100}});assert.equal(Object.values(bad.cargo).reduce((a,b)=>a+b,0),3);assert.equal(bad.tools.enxada_pedra,0);assert(!('evil'in bad.tools));
const old=JSON.parse(JSON.stringify(snapshot));delete old.npcs[0].work;delete old.villages[0].work;restoreAgents(g,old);assert.equal(cargoCount(n),0);assert.equal(v.materials.corda,0);assert.equal(v.pantry.food,snapshot.villages[0].food);
console.log('OK | save de carga, ferramentas, renovação e materiais; validação e legado');
v.pantry.water=10;abstractWork(n,{type:'work',place:'water_source'},200,60,true);assert.equal(v.pantry.water,10);abstractWork(n,{type:'work',place:'water_source'},260,60,false);assert.equal(v.pantry.water,11);assert.equal(cargoCount(n),0);
console.log('OK | abstrato respeita chuva e usa o mesmo estoque');
// Um NPC que acabou de sair da área ativa não recebe uma hora de produção retroativa.
g._npcActive=new Set([v.isle]);g.agentPhysics={bodies:new Map()};v.places={houses:[{}]};n.home=0;n.slot=0;
const h=n.mind.needs.hunger;abstractAgents(g,59);g._npcActive.clear();abstractAgents(g,1);assert.equal(n.mind.needs.hunger,h);assert.equal(n._abstractPending,1);
abstractAgents(g,60);assert.equal(n._abstractPending,0);assert.notEqual(n.mind.needs.hunger,h);
console.log('OK | transição de LOD não ganha hora retroativa de produção');

// Balanceamento: duas porções sob falta de água, sem criar estoque da fonte.
{
 const v={residents:8,pantry:{food:1,water:0}},n={role:'agricultor',village:v},m={role:'morador',village:v};
 assert.equal(workTask(n,{type:'work',place:'farm'},0).place,'farm');
 assert.equal(workTask(m,{type:'work',place:'farm'},0).place,'water_source');
 const f={role:'pescador',village:v};
 assert.equal(workTask(f,{type:'work',place:'dock'},0).place,'water_source');
 abstractWork(m,{type:'work',place:'water_source'},60,60,false);
 assert.equal(v.pantry.water,2);assert.equal(v.workSites.water_source.units,12);assert.equal(condition(m,'water_source'),76);
 for(let i=0;i<12;i++)assert(collectForNeed(m,'water_source',60));
 assert(!collectForNeed(m,'water_source',60));assert(!collectForNeed(m,'water_source',89));assert(collectForNeed(m,'water_source',90));
 console.log('OK | água renovável e prioridades de abastecimento sem produção grátis');
}
