import assert from 'node:assert/strict';
import { AgentPhysics, overlaps } from '../js/engine/agentPhysics.js';
import { AgentNavigation } from '../js/engine/agentNavigation.js';
import { CollisionWorld } from '../js/engine/collision.js';
const c=new CollisionWorld(512,512),p=new AgentPhysics(c),nav=new AgentNavigation(p);
let n=0; const test=(name,fn)=>{fn();console.log('OK | '+name);n++};
const put=(x,y,w=16,h=10)=>{const a={x,y};p.set(a,w,h,'npc');return a};
const move=(a,dx,dy)=>{Object.assign(a,p.move(a,a.x,a.y,16,10,dx,dy));p.sync(a)};
test('corpos dinâmicos: agente não atravessa jogador/outro agente',()=>{
  const a=put(60,80),b=put(110,80);move(a,150,0);assert(a.x<=94.01);assert(!overlaps(p.bodies.get(a).rect,p.bodies.get(b).rect));p.clear();
});
test('colisão estática e varredura de parede estreita',()=>{
  const a=put(30,100),r=c.add({x:100,y:50,w:2,h:130},'wall');move(a,200,0);assert(a.x<=92.01);c.remove(r);p.clear();
});
test('materialização em vaga livre',()=>{
  const a=put(80,80),b={x:80,y:80};const q=p.findFree(b,b.x,b.y,16,10,null);assert(q);Object.assign(b,q);p.set(b,16,10,'npc');assert(!overlaps(p.bodies.get(a).rect,p.bodies.get(b).rect));p.clear();
});
test('agente contorna parede por A* sem atravessar',()=>{
  const a=put(50,130),r=c.add({x:100,y:70,w:32,h:125},'wall'),goal={x:210,y:130};
  for(let i=0;i<600;i++){nav.move(a,goal,48,1/60,16,10);assert(!overlaps(p.bodies.get(a).rect,r));}
  assert(Math.hypot(a.x-goal.x,a.y-goal.y)<3,JSON.stringify(a));c.remove(r);p.clear();
});
test('agente contorna outro agente parado',()=>{
  const a=put(60,100),b=put(110,100),goal={x:170,y:100};
  for(let i=0;i<400;i++){nav.move(a,goal,48,1/60,16,10);assert(!overlaps(p.bodies.get(a).rect,p.bodies.get(b).rect));}
  assert(Math.hypot(a.x-goal.x,a.y-goal.y)<3,JSON.stringify(a));p.clear();
});
test('dois moradores em sentidos contrários não se sobrepõem',()=>{
  const a=put(70,100),b=put(190,100),aGoal={x:230,y:100},bGoal={x:30,y:100};
  for(let i=0;i<600;i++){nav.move(a,aGoal,48,1/60,16,10);nav.move(b,bGoal,48,1/60,16,10);assert(!overlaps(p.bodies.get(a).rect,p.bodies.get(b).rect));}
  assert(a.x>225&&b.x<35,JSON.stringify([a,b]));p.clear();
});
test('taxas 30 e 60 FPS produzem mesmo destino livre',()=>{
  for(const dt of [1/30,1/60]){const a=put(50,50);for(let t=0;t<5;t+=dt)nav.move(a,{x:170,y:70},48,dt,16,10);assert(Math.hypot(a.x-170,a.y-70)<1);p.clear();}
});
test('voador e corpo oculto ficam fora do índice',()=>{const a={x:50,y:50};p.set(a,16,10,'animal',false);assert(!p.bodies.has(a));});
console.log(n+' testes passaram.');
