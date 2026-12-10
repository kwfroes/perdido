import assert from 'node:assert/strict';
import {SoundField,perceive,animalSenses,HUMAN_SENSES,lineOfSight,sensoryMemory} from '../js/engine/perception.js';
import {CollisionWorld} from '../js/engine/collision.js';
import {AgentPhysics} from '../js/engine/agentPhysics.js';
import {Animal,Fauna} from '../js/systems/fauna.js';
import {restoreMind,mindSnapshot,makeMind,remember} from '../js/systems/agentMind.js';
const test=(name,f)=>{f();console.log('OK | '+name);};
test('visão exata: parede fina, contato bloqueado e água transparente',()=>{
  const c=new CollisionWorld(400,400),o={x:100,y:100,facing:1},q={x:106,y:100};
  const r=c.add({x:102.3,y:70,w:.1,h:80},'wall');
  assert(!lineOfSight(c,100,98,106,98));assert.equal(perceive(c,o,q,HUMAN_SENSES),null);
  c.remove(r);c.add({x:102.3,y:70,w:.1,h:80},'water');assert.equal(perceive(c,o,q,HUMAN_SENSES).sense,'contact');
});
test('perfis de espécie, orientação vertical, noite, chuva e luz',()=>{
  const c=new CollisionWorld(500,500),o={x:100,y:100,face:[0,-1]},q={x:100,y:10};
  assert(perceive(c,o,q,HUMAN_SENSES));assert(!perceive(c,o,{x:100,y:190},{...HUMAN_SENSES,fov:150}));
  assert(!perceive(c,o,q,HUMAN_SENSES,{dark:true}));assert(perceive(c,o,q,HUMAN_SENSES,{dark:true,lit:true}));
  assert(perceive(c,o,q,animalSenses({species:'gato'}),{dark:true}));
  assert(!perceive(c,o,{x:100,y:-30},HUMAN_SENSES,{rain:true}));
});
test('sons são eventos, não rastreamento; ruído próprio, chuva, paredes e expiração',()=>{
  const c=new CollisionWorld(500,500),s=new SoundField(3),o={x:100,y:100,seed:7},q={x:190,y:100};
  s.emit(o,'tool',100,100);assert(!s.hear(c,o,HUMAN_SENSES));
  const e=s.emit(q,'tool',190,100);q.x=400;
  const h=s.hear(c,o,HUMAN_SENSES);assert(h&&h.event===e.id&&h.x<230&&h.x!==q.x);assert.equal(s.hear(c,o,HUMAN_SENSES,{after:e.id}),null);
  c.add({x:135,y:70,w:4,h:70},'wall');assert(!s.hear(c,o,HUMAN_SENSES));s.advance(1);assert(!s.hear(c,o,HUMAN_SENSES));
  s.emit(q,'run',200,100);assert(!s.hear(c,o,HUMAN_SENSES,{rain:true}));
  for(let i=0;i<10;i++)s.emit(q,'step',100,100);assert.equal(s.events.length,3);
});
test('passos só são emitidos após deslocamento real; distância de corrida maior',()=>{
  const s=new SoundField(),c=new CollisionWorld(500,500),q={x:100,y:100},o={x:190,y:100};
  for(let i=0;i<100;i++)s.moved(q,0,0);assert.equal(s.events.length,0);
  s.moved(q,12,0);assert(!s.hear(c,o,HUMAN_SENSES));
  s.moved(q,12,0,'run');assert.equal(s.hear(c,o,HUMAN_SENSES).kind,'run');
});
test('memória sensorial serializável sem referência viva',()=>{
  const m=makeMind(1),s=new SoundField(),o={x:100,y:100},q={x:140,y:100};s.emit(q,'tool',q.x,q.y);
  remember(m,'sound',sensoryMemory(s.hear(new CollisionWorld(500,500),o,HUMAN_SENSES)),100,20);
  const restored=restoreMind(JSON.parse(JSON.stringify(mindSnapshot(m))),1);
  assert.equal(restored.memory.sound.sense,'hearing');assert.equal(restored.memory.sound.kind,'tool');assert(!('source' in restored.memory.sound));
});
test('predador perde visão e segue o último ponto conhecido, não a presa invisível',()=>{
  const c=new CollisionWorld(600,600),p=new AgentPhysics(c),f=Object.create(Fauna.prototype);
  const a=new Animal({id:1,species:'gato',x:100,y:100},null,null,5),b=new Animal({id:2,species:'calango',x:160,y:100},null,null,6);
  let aim;Object.assign(f,{physics:p,collision:c,minutes:100,night:true,step:(a,x,y)=>{aim={x,y};return 0;},sounds:new SoundField()});
  a.mind.needs.hunger=95;a.facing=1;p.set(a,...a.def.foot,'animal');p.set(b,...b.def.foot,'animal');
  assert(f.mindStep(a,.02,999,999,true));assert.deepEqual(aim,{x:160,y:100});
  b.x=230;p.sync(b);c.add({x:125,y:50,w:5,h:100},'wall');a._thinkT=0;f.minutes=101;
  assert(f.mindStep(a,.02,999,999,true));assert.deepEqual(aim,{x:160,y:100});assert(!b._predated);
  f.minutes=111;a._thinkT=0;assert(!f.mindStep(a,.02,999,999,true));assert.equal(a.mind.goal,'routine');
});
