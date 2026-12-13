import assert from 'node:assert/strict';
import {abstractWork,workTask,supplyTargets,rainSubsistence,canEmergencyCollect,collectForNeed,condition} from '../js/systems/npcWork.js';
import {abstractAgents} from '../js/save/agentState.js';
import {makeMind} from '../js/systems/agentMind.js';
import {weatherAt} from '../js/data/weather.js';
const village=(food=0,water=0)=>({isle:1,residents:8,pantry:{food,water},places:{houses:[{door:{x:32,y:32}}]}});
const worker=(v,role='morador',id='1:0')=>({id,role,village:v,home:0,slot:0,seed:23,mind:makeMind(23)});
{
 const v=village(),n=worker(v),work={type:'work',place:'water_source'};
 assert.deepEqual(supplyTargets(v),{water:24,food:16});
 assert(rainSubsistence(n,work));assert(!rainSubsistence(n,work,true));
 abstractWork(n,work,60,60,true,true);
 assert.equal(v.pantry.water,0);assert(!v.workSites?.water_source);
 abstractWork(n,work,120,60,true,false);
 assert.equal(v.pantry.water,1);assert.equal(v.workSites.water_source.units,13);
 assert.equal(condition(n,'water_source'),88);
 abstractWork(n,work,180,60,false);
 assert.equal(v.pantry.water,3);assert.equal(v.workSites.water_source.units,12);
 assert.equal(condition(n,'water_source'),64);
 for(let i=0;i<12;i++)assert(collectForNeed(n,'water_source',180));
 assert(!collectForNeed(n,'water_source',180));
 assert.equal(v.pantry.water,3);
 assert(!rainSubsistence(n,{type:'social',place:'water_source'}));
 assert.equal(workTask(n,{type:'social',place:'meeting_area'},180).type,'social');
 assert(!canEmergencyCollect(89,false,true));assert(canEmergencyCollect(90,false,true));
 assert(canEmergencyCollect(75,false,false));assert(!canEmergencyCollect(100,true,false));
 console.log('OK | chuva moderada: trabalho essencial limitado; trovoada bloqueia, fonte finita, sem folga abolida');
}
function fixture(v,npcs,force='clear',key='V5-E-1808-1997'){
 return {world:{key},clock:{minutes:0},weather:{force,key,graceUntil:0},npcs,villages:[v],_npcActive:new Set(),agentPhysics:{bodies:new Map()},fauna:{animals:[]}};
}
{
 const v=village(0,1),a=worker(v,'lider','1:a'),b=worker(v,'guardiao','1:b');
 a.mind.needs.hunger=b.mind.needs.hunger=0;a.mind.needs.thirst=65;b.mind.needs.thirst=95;
 const g=fixture(v,[a,b],'storm');g.clock.minutes=60;abstractAgents(g,60,{forceNpc:true});
 assert.equal(v.pantry.water,0);assert(b.mind.needs.thirst<50);assert(a.mind.needs.thirst>65);assert(!v.workSites?.water_source);
 console.log('OK | disputa por água prioriza sede crítica, não ID; sem coleta externa na trovoada');
}
{
 const v=village(),a=worker(v,'lider');a.mind.needs.hunger=0;a.mind.needs.thirst=94;
 const g=fixture(v,[a],'rain');g.clock.minutes=60;abstractAgents(g,60,{forceNpc:true});
 assert(a.mind.needs.thirst<50);assert.equal(v.workSites.water_source.units,13);assert.equal(v.pantry.water,0);
 console.log('OK | emergência pode interromper sono sob chuva moderada e consome unidade real, sem criar estoque');
}
{
 const key='V5-E-QA-0001';let start;
 for(let m=3*1440;m<100*1440;m+=60){
   const w=Array.from({length:6},(_,i)=>weatherAt(key,m+i*60+30).rain>.05);
   if(w.some(Boolean)&&w.some(x=>!x)){start=m;break;}
 }
 assert(Number.isFinite(start));
 const create=()=>{const v=village(10,15),n=worker(v,'agricultor'),g=fixture(v,[n],null,key);g.clock.minutes=start;return g;};
 const a=create(),b=create();for(let i=1;i<=6;i++){a.clock.minutes=start+i*60;abstractAgents(a,60,{forceNpc:true});}
 b.clock.minutes=start+360;abstractAgents(b,360,{forceNpc:true});
 assert.deepEqual(a.villages[0].pantry,b.villages[0].pantry);
 assert.deepEqual(a.villages[0].workSites,b.villages[0].workSites);
 assert.deepEqual(a.npcs[0].mind.needs,b.npcs[0].mind.needs);
 assert.deepEqual(a.npcs[0].work,b.npcs[0].work);
 console.log('OK | salto de 6 h com mudança de clima equivale a seis horas de replay, mesmas fontes e necessidades');
}
