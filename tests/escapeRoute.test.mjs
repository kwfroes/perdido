import assert from 'node:assert/strict';
import {CollisionWorld} from '../js/engine/collision.js';
import {AgentPhysics,overlaps} from '../js/engine/agentPhysics.js';
import {AgentNavigation} from '../js/engine/agentNavigation.js';
import {Animal,Fauna} from '../js/systems/fauna.js';
import {TERRAIN as TR,TILE} from '../js/world/constants.js';
function coast(species='gato',sealed=false){
  const W=16,H=16,terrain=new Uint8Array(W*H).fill(TR.WATER);
  for(let y=2;y<=9;y++)for(let x=2;x<=8;x++)terrain[y*W+x]=TR.SAND;
  const world={W,H,terrain},collision=new CollisionWorld(W*TILE,H*TILE);
  // Same shoreline blocks as the session (full water outside land).
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(terrain[y*W+x]===TR.WATER)collision.add({x:x*TILE,y:y*TILE,w:TILE,h:TILE},'water');
  const physics=new AgentPhysics(collision),nav=new AgentNavigation(physics);
  const a=new Animal({id:1,species,x:278,y:312},null,null,5),player={x:235,y:300};
  const f=Object.assign(Object.create(Fauna.prototype),{world,collision,physics,nav,night:true,hour:18,minutes:1080,season:0,_player:player});
  physics.set(a,...a.def.foot,'animal');physics.set(player,16,10,'player');
  if(sealed){collision.add({x:260,y:288,w:28,h:5},'wall');collision.add({x:254,y:288,w:6,h:32},'wall');}
  return {f,a,player,physics,collision};
}
for(const species of ['gato','cachorro_do_mato']){
  const {f,a,player,physics}=coast(species);const start={x:a.x,y:a.y};a.fleeT=1;a.lastThreat={...player};
  let moved=0;
  for(let i=0;i<160;i++){
    const before={x:a.x,y:a.y};f.minutes+=1/30;f.updateAnimal(a,1/60,player.x,player.y);moved+=Math.hypot(a.x-before.x,a.y-before.y);
    assert(f.traversable(a,a.x,a.y));assert(physics.free(a,a.x,a.y,...a.def.foot,(x,y)=>f.traversable(a,x,y),true));
    assert(Math.hypot(a.x-before.x,a.y-before.y)<=a.def.runSpeed/60+.02);
  }
  assert(moved>70,species+' moved '+moved);assert(a.y<start.y-50,JSON.stringify({species,start,x:a.x,y:a.y,moved}));assert(Math.hypot(a.x-player.x,a.y-player.y)>70);
  console.log('OK | '+species+' contorna ponta de praia sem atravessar água/entidades');
}
{
 const {f,a,player,collision}=coast('gato',true);
 let routeCalls=0;const segment=f.nav.segment.bind(f.nav);f.nav.segment=(...args)=>{routeCalls++;return segment(...args)};
 const start={x:a.x,y:a.y};for(let i=0;i<60;i++)f.escapeStep(a,player,95,1/60);
 assert.deepEqual({x:a.x,y:a.y},start);assert.equal(a.anim,'idle');assert(routeCalls<50,'não recalcula todo quadro: '+routeCalls);
 console.log('OK | totalmente encurralado: para em alerta e limita tentativas');
}
