import {allocatePantry} from '../js/systems/pantryReservations.js';
import {hasCompanion} from '../js/game/npcs.js';
import assert from 'node:assert/strict';
import {makeMind,advanceMind,choose,remember,recall,mindSnapshot,restoreMind,needAction,needScore,supplyPlan,planStep,nextStep,abandonPlan,avoidTarget,targetBlocked} from '../js/systems/agentMind.js';
import {perceive,lineOfSight} from '../js/engine/perception.js';
import {CollisionWorld} from '../js/engine/collision.js';
import {AgentPhysics} from '../js/engine/agentPhysics.js';
import {AgentNavigation} from '../js/engine/agentNavigation.js';
import {Animal,Fauna} from '../js/systems/fauna.js';
import {agentsToJSON,restoreAgents,abstractAgents} from '../js/save/agentState.js';
let count=0;const test=(n,f)=>{f();count++;console.log('OK | '+n)};
test('necessidades aumentam com tempo, descanso reduz cansaço',()=>{
  const m=makeMind(100),h=m.needs.hunger,f=m.needs.fatigue;
  advanceMind(m,60,{rest:true});assert(m.needs.hunger>h);assert(m.needs.fatigue<f);
});
test('decisão respeita compromisso, mas perigo interrompe',()=>{
  const m=makeMind(2);
  choose(m,[{id:'eat',score:70}]);assert.equal(m.goal,'eat');
  choose(m,[{id:'eat',score:68},{id:'drink',score:72}]);assert.equal(m.goal,'eat');
  choose(m,[{id:'eat',score:70},{id:'flee',score:100,urgent:true}]);assert.equal(m.goal,'flee');
});
test('memória expira e não acompanha alvo que não foi percebido',()=>{
  const m=makeMind(3);remember(m,'threat',{x:80,y:120},100,10);assert.equal(recall(m,'threat',105).x,80);assert.equal(recall(m,'threat',111),null);
});
test('visão frontal, parede e audição de corrida',()=>{
  const c=new CollisionWorld(512,512),a={x:100,y:100,facing:1},p={vision:100,hearing:120,fov:90,touch:5};
  assert.equal(perceive(c,a,{x:150,y:100},p).sense,'vision');
  assert.equal(perceive(c,a,{x:50,y:100},p),null);
  c.add({x:120,y:70,w:10,h:60},'wall');
  assert(!lineOfSight(c,100,100,150,100));assert.equal(perceive(c,a,{x:150,y:100},p),null);
  assert.equal(perceive(c,a,{x:150,y:100},p,{noise:1}).sense,'hearing');
});
test('reserva de destino evita duas ocupações',()=>{
  const p=new AgentPhysics(new CollisionWorld(500,500)),a={},b={};
  assert(p.reserve(a,100,100,16,10));assert(!p.reserve(b,105,100,16,10));p.unreserve(a);assert(p.reserve(b,105,100,16,10));
});
test('predador faminto escolhe presa e caça sem depender do jogador',()=>{
  const c=new CollisionWorld(500,500),p=new AgentPhysics(c),nav=new AgentNavigation(p),f=Object.create(Fauna.prototype);
  const a=new Animal({id:1,species:'gato',x:100,y:100},null,null,5),b=new Animal({id:2,species:'calango',x:115,y:100},null,null,6);
  Object.assign(f,{physics:p,nav,collision:c,minutes:100,night:true,tileOk:()=>true,animals:[a,b],season:0});a.mind.needs.hunger=98;a.facing=1;
  p.set(a,...a.def.foot,'animal');p.set(b,...b.def.foot,'animal');
  assert(f.mindStep(a,1/60,999,999,true));assert(b._predated);assert(b._returnAt>f.minutes);assert(a.mind.needs.hunger<50);assert(!f.present(b));assert(!p.bodies.has(b));
});
test('save restaura necessidades, personalidade, posição e despensa; fingerprint protege mundos',()=>{
  const a=new Animal({id:1,species:'jabuti',x:100,y:100},null,null,5);
  const n={id:'1:0',seed:6,seen:true,x:120,y:130,hidden:false,mind:makeMind(6)};
  const v={isle:1,pantry:{food:8,water:12}}, g={fingerprint:'a',world:{W:100,H:100,T:32},npcs:[n],npcTerrain:()=>true,fauna:{animals:[a],tileOk:()=>true},villages:[v],clock:{minutes:10}};
  a.mind.needs.hunger=77;n.mind.needs.thirst=68;const s=JSON.parse(JSON.stringify(agentsToJSON(g)));a.x=140;a.mind.needs.hunger=1;n.x=180;n.mind.needs.thirst=1;v.pantry.food=0;
  restoreAgents(g,s);assert.equal(a.x,100);assert.equal(a.mind.needs.hunger,77);assert.equal(n.x,120);assert.equal(n.mind.needs.thirst,68);assert.equal(v.pantry.food,8);
  assert.deepEqual(a.mind.traits,s.animals[0].mind.traits);a.x=160;restoreAgents(g,{...s,fingerprint:'other'});assert.equal(a.x,160);restoreAgents(g,null);
});
test('urgência fisiológica vence compromisso, mas ameaça tem prioridade máxima',()=>{
  const m=makeMind(51);choose(m,[{id:'routine',score:48},{id:'social',score:78}]);
  assert(needScore(95)>95);
  choose(m,[{id:'social',score:100},needAction('drink',90)]);assert.equal(m.goal,'drink');
  choose(m,[needAction('drink',100),{id:'safety',score:80,urgent:true}]);assert.equal(m.goal,'safety');
});
test('plano sem estoque tem quatro etapas, carga preserva retorno após interrupção e save',()=>{
  const m=makeMind(2);m.goal='eat';supplyPlan(m,'eat',0,100);assert.equal(planStep(m),'travel_source');
  nextStep(m,101);assert.equal(planStep(m),'collect');m.plan.elapsed=4;m.carry.food=1;nextStep(m,102);
  const restored=restoreMind(mindSnapshot(m),2);assert.equal(restored.carry.food,1);assert.equal(planStep(restored),'travel_home');
  restored.goal='safety';restored.plan=null;supplyPlan(restored,'eat',0,103);assert.deepEqual(restored.plan.steps,['travel_home','consume']);
  restored.goal='eat';abandonPlan(restored,110,20);choose(restored,[{id:'routine',score:40},needAction('eat',99)],{now:120});
  assert.equal(restored.goal,'routine');choose(restored,[{id:'routine',score:40},needAction('eat',99)],{now:130});assert.equal(restored.goal,'eat');
  const invalid=restoreMind({...mindSnapshot(m),plan:{...m.plan,index:7}},2);assert.equal(invalid.plan,null);
});
test('despensa escassa prioriza fome crítica, revalida compromisso e não duplica unidades',()=>{
  const v={pantry:{food:1,water:1}},mk=(id,h,res='food')=>{
    const mind=makeMind(id);mind.needs[res==='food'?'hunger':'thirst']=h;
    return {n:{id},mind,v,intention:res==='food'?'eat':'drink',supply:true,res};
  };
  const a=mk(1,70),b=mk(2,98),w=mk(3,80,'water');
  supplyPlan(a.mind,'eat',1,10);
  assert.deepEqual([...allocatePantry([a,b,w])].sort((x,y)=>x.id-y.id),[b.n,w.n]);
  assert.deepEqual(v.pantry,{food:1,water:1});
  b.mind.carry.food=1;assert(allocatePantry([a,b]).has(a.n));
  a.mind.plan=null;supplyPlan(a.mind,'eat',0,10);
  b.mind.carry.food=0;assert(allocatePantry([a,b]).has(b.n));
  b.supply=false;assert.equal(allocatePantry([a,b]).size,0);
});
test('socialização exige companhia real desobstruída',()=>{
  const c=new CollisionWorld(500,500),p=new AgentPhysics(c),v={},a={x:100,y:100,village:v,state:'SOCIALIZING'},b={x:130,y:100,village:v,state:'SOCIALIZING'};
  p.set(a,16,10,'npc');assert(!hasCompanion(p,a));p.set(b,16,10,'npc');assert(hasCompanion(p,a));
  c.add({x:114,y:70,w:4,h:50},'wall');assert(!hasCompanion(p,a));
});
test('memória de alvo inacessível é específica, expira e tem limite',()=>{
  const m=makeMind(1);avoidTarget(m,'food:a',100,60);assert(targetBlocked(m,'food:a',110));assert(!targetBlocked(m,'food:b',110));assert(!targetBlocked(m,'food:a',161));
  for(let i=0;i<20;i++)avoidTarget(m,'water:'+i,200+i,60);assert(Object.keys(m.targetFailures).length<=8);
});
test('fauna procura recurso alternativo depois de bloquear o primeiro',()=>{
  const f=Object.create(Fauna.prototype),a=new Animal({id:1,species:'jabuti',x:100,y:100},null,null,5);
  const food=[{id:'a',type:'grass',x:110,y:100},{id:'b',type:'grass',x:150,y:100}];
  Object.assign(f,{minutes:100,resourceIndex:{near:()=>[...food]},physics:{findFree:(_a,x,y)=>({x,y})},traversable:()=>true});
  assert.equal(f.foodAt(a).id,'a');
  avoidTarget(a.mind,'food:a',100,60);assert.equal(f.foodAt(a).id,'b');
  f.minutes=161;assert.equal(f.foodAt(a).id,'a');
});
console.log(count+' testes de cognição passaram.');
