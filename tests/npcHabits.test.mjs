import assert from 'node:assert/strict';
import {PROFILES} from '../js/data/npcProfileCatalog.js';
import {dayKind,dayTasks,stateAt} from '../js/systems/npcSchedule.js';
import {DAY_T,DAY_M,DAY_D} from '../js/data/npcRoutines.js';
import {workSeconds,workSkillFactor,workWear,condition,produce,deliver,workOf,workTask,abstractWork} from '../js/systems/npcWork.js';

const point=(x,y)=>({x,y});
const places={houses:[{door:point(10,10)},{door:point(20,20)}],meeting_area:point(20,10),farm:point(40,10),water_source:point(60,10),fishing_spot:point(80,10),dock:point(100,10),hunting_area:point(120,10),workbench:point(140,10),herb_grove:point(160,10),healer_station:point(180,10),guard_post:point(200,10),clay_bank:point(220,10)};
places.patrol=[places.guard_post,places.dock];
const base={id:'n',seed:42,home:0,slot:0,role:'agricultor'};
const personal={...base,profile:{habitos:['acordar_cedo','dormir_tarde','cuidar_plantas','atividades_solitarias','descansar_tarde'],preferencias:{ambiente:'campo'}}};
const day=Array.from({length:7},(_,i)=>i+1).find(d=>dayKind(base,d)==='D');
const standard=dayTasks(base,day,places),custom=dayTasks(personal,day,places);
assert.equal(custom[1].t0,standard[1].t0-15);
assert.equal(custom.at(-1).t0,standard.at(-1).t0+20);
assert.equal(custom[3].place,'farm');assert.equal(custom[2].place,'farm');assert(custom[2].stroll);
assert.equal(custom[5].t0,standard[5].t0+15);
assert.deepEqual(dayTasks(personal,day,places),custom);
const visit={...personal,profile:{...personal.profile,habitos:[...personal.profile.habitos,'visitar_amigos']}};
assert.equal(dayTasks(visit,day,places)[2].place,'house:1');
for(const role of Object.keys(DAY_T)){
 for(const profile of PROFILES){
  const n={...base,role,profile};
  for(let d=1;d<=7;d++){
   const tasks=dayTasks(n,d,places), kind=dayKind(n,d), original=kind==='T'?DAY_T[role]:kind==='M'?DAY_M:DAY_D;
   assert.equal(tasks.length,original.length);assert.equal(tasks[0].t0,0);
   assert.deepEqual(tasks.map(t=>t.type),original.map(t=>t[2]));
   for(let i=1;i<tasks.length;i++)assert(tasks[i].t0>tasks[i-1].t0&&tasks[i].t0<1440);
   for(const t of tasks)assert(t.place.startsWith('house:')||places[t.place]);
  }
 }
}
const stuck=stateAt(personal,(day-1)*1440+custom[2].t0+20,places,()=>null);
assert(stuck.stuck);assert.deepEqual([stuck.x,stuck.y],[10,10]);
console.log('OK | 1000 perfis, todos os ofícios e dias: ordem, folga, destinos válidos, rotina previsível, sem rota não atravessa.');

const npc=level=>({...base,village:{residents:8,pantry:{food:20,water:20},materials:{erva:4,argila:2,fibra:4}},profile:{habilidades:{agricultura:level,pesca:level,preparo_remedios:level,artesanato:level}}});
const expert=npc(5),novice=npc(0),legacy={...npc(3),profile:null};
assert.equal(workSeconds('farm',legacy),12);
assert.equal(workWear(legacy,'farm'),12);
assert(workSeconds('farm',expert)<12&&workSeconds('farm',novice)>12);
assert.equal(workSkillFactor(expert,'water_source'),1);
assert.equal(workSkillFactor(npc(99),'farm'),1);
assert(workWear(expert,'farm')<12&&workWear(novice,'farm')>12);
for(const n of [expert,novice,legacy]){
 for(let i=0;i<3;i++)assert(produce(n,'farm',0));assert(!produce(n,'farm',0));
 assert.equal(n.village.pantry.food,20);assert.equal(deliver(n),3);assert.equal(n.village.pantry.food,23);
 assert.equal(n.village.workSites.farm.units,5);
 assert.equal(condition(n,'farm'),100-3*workWear(n,'farm'));
 assert(produce(n,'healer_station',0));assert.equal(n.village.materials.erva,2);assert.equal(n.village.materials.argila,1);
 assert.equal(deliver(n),1);assert.equal(n.village.materials.cataplasma,1);
}
const tidy=npc(3);tidy.village.pantry.water=tidy.village.residents*3;tidy.profile.habitos=['organizar_ferramentas'];workOf(tidy).tools.enxada_pedra=20;
assert.equal(workTask(tidy,{type:'work',place:'farm'},100).type,'repair');
const low=npc(3);low.profile.habitos=['organizar_ferramentas'];workOf(low).tools.enxada_pedra=20;low.village.pantry.food=1;low.village.pantry.water=1;
assert.equal(workTask(low,{type:'work',place:'farm'},100).type,'work');
assert.equal(workTask(tidy,{type:'social',place:'meeting_area'},100).type,'social');
let totals=[0,0,0];
for(let hour=1;hour<=300;hour++){
 for(const [i,level] of [5,0,null].entries()){
  const n=npc(level);if(level===null)n.profile=null;
  abstractWork(n,{type:'work',place:'farm'},hour*60,60,false);
  const q=n.village.pantry.food-20;assert(q>=0&&q<=3);
  assert.equal(n.village.workSites?.farm?.units??8,8-q);
  assert.equal(condition(n,'farm'),100-workWear(n,'farm')*q);
  totals[i]+=q;
 }
}
assert(totals[0]>totals[2]&&totals[1]<totals[2]);assert.equal(totals[2],300);
const blocked=npc(5);abstractWork(blocked,{type:'work',place:'farm'},60,59,false);assert.equal(blocked.village.pantry.food,20);
abstractWork(blocked,{type:'work',place:'farm'},120,60,true);assert.equal(blocked.village.pantry.food,20);
console.log('OK | níveis de habilidade, ritmo e desgaste, LOD determinístico, estoque/insumos reais, manutenção e urgência.',totals);
