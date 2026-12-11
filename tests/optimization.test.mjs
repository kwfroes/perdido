import assert from 'node:assert/strict';
import {AgentPhysics} from '../js/engine/agentPhysics.js';
import {AgentNavigation} from '../js/engine/agentNavigation.js';
import {CollisionWorld} from '../js/engine/collision.js';
import {findEscapeRoute} from '../js/engine/escapeRoute.js';
import {ChunkedGround} from '../js/world/chunkedGround.js';
import {RegionAtlas} from '../js/save/regionState.js';
import {RiverMixin} from '../js/game/river.js';

{
 const c=new CollisionWorld(600,600),p=new AgentPhysics(c);
 const wall=c.add({x:0,y:0,w:600,h:600});
 const agents=Array.from({length:32},(_,i)=>({x:100+i,y:100}));
 const search=p.findFree.bind(p);let calls=0;
 p.findFree=(...args)=>{calls++;return search(...args);};
 for(let frame=0;frame<60;frame++){
   p.clear();
   for(const a of agents)assert.equal(p.materialize(a,a.x,a.y,16,10,null,frame/60,16),null);
   assert(p.materializationStats.searches<=8);
 }
 assert(calls<32*60/5); // anteriormente uma busca por agente a cada quadro
 c.remove(wall);p.clear();for(const a of agents)assert.deepEqual(p.materialize(a,a.x,a.y,16,10,null,1,16),a);
 assert.equal(p.materializationStats.searches,0); // liberação direta sem esperar o cooldown
 console.log('OK | materialização: '+calls+' buscas contra 1920 tentativas sem limitação; reentrada direta imediata');
}
{
 const c=new CollisionWorld(400,400),p=new AgentPhysics(c),nav=new AgentNavigation(p);
 c.add({x:180,y:0,w:20,h:400});const a={x:165,y:200},b={x:165,y:300};
 nav.beginFrame();
 assert(findEscapeRoute(p,nav,a,{x:130,y:200},12,8)?.path.length);
 assert.deepEqual(findEscapeRoute(p,nav,b,{x:130,y:300},12,8),{deferred:true});
 const direct=findEscapeRoute(p,nav,{x:100,y:100},{x:125,y:100},12,8);
 assert(direct?.path.length&&!direct.detour); // fuga reta não depende do orçamento
 nav.endFrame();assert.equal(nav.stats.escapeSearches,1);
 nav.beginFrame();assert(findEscapeRoute(p,nav,b,{x:130,y:300},12,8)?.path.length);nav.endFrame();
 console.log('OK | fuga: uma busca de desvio por quadro e fuga direta imediata');
}
{
 const world={W:400,H:400},g=new ChunkedGround(world,{}, {maxChunks:64});g.build=()=>{g.built++;return {}};
 const ctx={drawImage(){}};
 for(let i=0;i<100;i++){g.draw(ctx,2000,2000,800,450);g.prefetch(2000,2000,800,450);}
 const built=g.built;assert(g.max<=20);assert(g.cache.size<=g.max);
 for(let i=0;i<100;i++){g.draw(ctx,2000,2000,800,450);g.prefetch(2000,2000,800,450);}
 assert.equal(g.built,built);
 for(let x=2000;x<9000;x+=64){g.draw(ctx,x,2000,800,450);g.prefetch(x,2000,800,450);assert(g.cache.size<=g.max);}
 const tiny=new ChunkedGround(world,{}, {maxChunks:2});tiny.build=()=>{tiny.built++;return {};};
 for(let i=0;i<20;i++){tiny.draw(ctx,2000,2000,1200,720);tiny.prefetch(2000,2000,1200,720);}
 const b=tiny.built;for(let i=0;i<20;i++){tiny.draw(ctx,2000,2000,1200,720);tiny.prefetch(2000,2000,1200,720);}
 assert.equal(tiny.built,b);console.log('OK | cache aquecido, zoom, viagem de câmera e tela maior que o orçamento');
}
{
 const world={W:400,H:400,code:'V3-E-1808-1997',terrain:new Uint8Array(160000),biome:new Uint8Array(160000)};
 const a=new RegionAtlas(world,null,10);a.reveal(500,500,10);
 const first=a.toJSON(10),cache=a._encoded.get('C');assert.equal(a.toJSON(11).regions.C.chart,first.regions.C.chart);
 assert.equal(a._encoded.get('C'),cache);
 a.reveal(2000,2000,12);const next=a.toJSON(12);assert.notEqual(next.regions.C.chart,first.regions.C.chart);
 const b=new RegionAtlas(world,{atlas:next},12);assert.deepEqual(b.toJSON(12),next);
 console.log('OK | atlas: cache de serialização, revelação e restauração sem alterar formato');
}

{
 const g={river:{flooded:false},_fa:1,floodGround:{cache:new Map([[1,{}]])}};
 RiverMixin.prototype.floodFade.call(g,2);
 assert.equal(g._fa,.6);assert.equal(g.floodGround.cache.size,1);
 RiverMixin.prototype.floodFade.call(g,4);
 assert.equal(g._fa,0);assert.equal(g.floodGround.cache.size,0);
 console.log('OK | cache da cheia preservado durante fusão e liberado após recuo');
}
