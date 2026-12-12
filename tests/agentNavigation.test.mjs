import assert from 'node:assert/strict';
import {AgentPhysics, overlaps} from '../js/engine/agentPhysics.js';
import {AgentNavigation} from '../js/engine/agentNavigation.js';
import {CollisionWorld} from '../js/engine/collision.js';
const setup=(W=512,H=512)=>{const c=new CollisionWorld(W,H),p=new AgentPhysics(c),nav=new AgentNavigation(p);return {c,p,nav,put(x,y,w=16,h=10){const a={x,y};p.set(a,w,h,'npc');return a;}};};
{
  const {c,nav,put}=setup(4096,512),a=put(100,230),goal={x:3500,y:230};
  c.add({x:2000,y:0,w:20,h:300});
  const path=nav.route(a,goal,16,10);assert(path?.length>1);let from=a;
  for(const q of path){assert(nav.segment(a,from,q,16,10));from=q;}
  assert.deepEqual(path.at(-1),goal);console.log('OK | rota acima de 3.000 pixels, sem corte em 100 células');
}
{
  const {c,nav,put}=setup(),a=put(100,100,2,2);
  c.add({x:125,y:0,w:0.2,h:200});
  assert(!nav.segment(a,a,{x:150,y:100},2,2));console.log('OK | segmento detecta obstáculo subpixel');
}
{
  const {c,p,nav,put}=setup(),a=put(50,130),b=put(50,230),goal={x:410,y:130},g2={x:410,y:230};
  c.add({x:200,y:0,w:12,h:330});
  nav.beginFrame();nav.move(a,goal,60,1/60,16,10);nav.move(b,g2,60,1/60,16,10);nav.endFrame(2,100);
  assert.equal(nav.stats.units,2);assert.equal(nav.stats.queued,2);
  let frames=0;while((!a._nav.path||!b._nav.path)&&frames++<600){nav.beginFrame();nav.move(a,goal,60,1/60,16,10);nav.move(b,g2,60,1/60,16,10);nav.endFrame(32,100);assert(nav.stats.units<=32);}
  assert(a._nav.path&&b._nav.path);
  c.add({x:100,y:0,w:4,h:512});
  for(let i=0;i<60;i++){nav.beginFrame();nav.move(a,goal,60,1/60,16,10);nav.endFrame(32,100);}
  assert(a.x<=92.01);assert(!b._nav.pending);p.remove(a);
  nav.beginFrame();nav.endFrame();assert.equal(nav.stats.queued,0);
  console.log('OK | orçamento, alternância de agentes, alteração de mapa e cancelamento');
}
{
  // Corredor com 12px de altura e dois recuos nas extremidades.
  const {c,p,nav,put}=setup(400,240);
  c.add({x:110,y:0,w:180,h:100});
  c.add({x:110,y:112,w:180,h:128});
  const a=put(130,111),b=put(270,111),ga={x:340,y:111},gb={x:60,y:111};
  let yielded=false;
  for(let i=0;i<1800;i++){
    nav.beginFrame();nav.move(a,ga,48,1/60,16,10);nav.move(b,gb,48,1/60,16,10);nav.endFrame(128,100);
    yielded ||= !!a._nav.yield||!!b._nav.yield;
    assert(!overlaps(p.bodies.get(a).rect,p.bodies.get(b).rect));
    for(const v of p.bodies.values())for(const r of c.rects)assert(!overlaps(v.rect,r));
  }
  assert(yielded,'nenhum agente cedeu');assert(a.x>337&&b.x<63,JSON.stringify({a:{x:a.x,y:a.y,s:a._nav.status},b:{x:b.x,y:b.y,s:b._nav.status}}));
  console.log('OK | corredor estreito: recuo e passagem sem sobreposição');
}
{
  const {c,p,nav,put}=setup(320,120);
  c.add({x:0,y:0,w:320,h:50});c.add({x:0,y:62,w:320,h:58});
  const a=put(80,61),b=put(240,61);
  for(let i=0;i<900;i++){
    nav.beginFrame();nav.move(a,{x:280,y:61},48,1/60,16,10);nav.move(b,{x:40,y:61},48,1/60,16,10);nav.endFrame(128,100);
    assert(a.x<=b.x);assert(!overlaps(p.bodies.get(a).rect,p.bodies.get(b).rect));
    for(const v of p.bodies.values())for(const r of c.rects)assert(!overlaps(v.rect,r));
  }
  console.log('OK | passagem sem recuo: espera segura, sem atravessar corpos');
}
{
 // Cruzamento em campo aberto: apenas um cede, ambos passam sem piscar
 // alternando esquerdas/direitas indefinidamente.
 const {p,nav,put}=setup(420,240),a=put(90,120),b=put(330,120),ga={x:340,y:120},gb={x:80,y:120};
 let yields=0,reverse=0;
 for(let i=0;i<1200;i++){
  const ax=a.x,bx=b.x;
  nav.beginFrame();nav.move(a,ga,48,1/60,16,10);nav.move(b,gb,48,1/60,16,10);nav.endFrame(128,100);
  if(a._nav.yield||b._nav.yield)yields++;
  if(a.x<ax-.05||b.x>bx+.05)reverse++;
  assert(!overlaps(p.bodies.get(a).rect,p.bodies.get(b).rect));
 }
 assert(a.x>337&&b.x<83&&yields>0&&reverse<100,JSON.stringify({ax:a.x,bx:b.x,yields,reverse}));
 console.log('OK | moradores se cruzam em campo aberto, com cessão estável e sem ciclos de recuo');
}
