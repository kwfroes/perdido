import assert from 'node:assert/strict';
import {Animal,Fauna} from '../js/systems/fauna.js';
import {HuntMixin,segmentCircleT,segmentRectT} from '../js/game/hunt.js';
import {CollisionWorld} from '../js/engine/collision.js';
import {AgentPhysics} from '../js/engine/agentPhysics.js';
import {SoundField} from '../js/engine/perception.js';
import {Player} from '../js/entities/player.js';
import {HUNT,ROAST,ITEMS} from '../js/data/items.js';
import {agentsToJSON,restoreAgents} from '../js/save/agentState.js';

const test=(name,fn)=>{fn();console.log('OK | '+name);};
const bird=(species='garca',x=100,y=100,id=1)=>new Animal({species,x,y,id},null,null,id+10);
function fixture(...animals){
  const collision=new CollisionWorld(1000,1000), player=new Player(85,100);
  const fauna=Object.assign(Object.create(Fauna.prototype),{animals,collision,minutes:600,radius:0,season:0,night:false,traversable:()=>true});
  const g=Object.assign(new HuntMixin(),{collision,player,fauna,clock:{minutes:600},world:{W:32,H:32,T:32},fingerprint:'test',items:{adaga:1},interaction:{target:null},agentPhysics:new AgentPhysics(collision),sounds:new SoundField(),give(k,n){this.items[k]=(this.items[k]||0)+n;},wearTool(){},gain(){},mark(){},toast(){},rand:()=>.99,sb:()=>0});
  g.initHunt();return g;
}
test('Captura exige adaga, rastejo, proximidade, calma e linha de visão',()=>{
  const a=bird(),g=fixture(a),p=g.player;
  assert(!g.canCaptureBird(a));p.setPosture('crouch');assert(!g.canCaptureBird(a));p.setPosture('crawl');
  assert(g.canCaptureBird(a));delete g.items.adaga;assert(!g.canCaptureBird(a));g.items.adaga=1;
  const wall=g.collision.add({x:92,y:70,w:2,h:45},'wall');assert(!g.canCaptureBird(a));g.collision.remove(wall);
  p.x=70;assert(!g.canCaptureBird(a));p.x=85;
  a._alertT=.6;assert(!g.canCaptureBird(a));a._alertT=0;a.fleeT=1;assert(!g.canCaptureBird(a));a.fleeT=0;
  a.state='fly';assert(!g.canCaptureBird(a));a.state='idle';
  assert.equal(g.huntActionFor(a).kind,'birdCapture');
});
test('Captura dá carne e pena uma vez, assado válido e retorno persistente',()=>{
  const a=bird(),g=fixture(a);g.player.setPosture('crawl');g.interaction.target=a;
  assert(g.captureBird(a));assert.equal(g.items.garca_carne,2);assert.equal(g.items.pena,2);assert(!g.fauna.present(a));
  assert.equal(g.interaction.target,null);assert.equal(a._returnAt,600+5*1440);
  g.captureBird(a);assert.equal(g.items.garca_carne,2);assert(!g.caught?.has(a.id));
  assert.equal(ROAST.garca_carne,'ave_assada');assert(ITEMS.ave_assada.food);
  const backup=JSON.parse(JSON.stringify(agentsToJSON(g))),b=bird(),h=fixture(b);
  restoreAgents(h,backup);assert(!h.fauna.present(b));assert.equal(b._returnAt,a._returnAt);
  h.fauna.minutes=b._returnAt;h.fauna.update(.016,{x:500,y:500},500,500,100,100);
  assert(h.fauna.present(b));assert.equal(b.hp,null);assert.equal(b.state,'idle');
});
test('Flecha varrida: primeiro contato, altura e parede antes do alvo',()=>{
  assert.equal(segmentCircleT(0,0,100,0,50,0,5),.45);
  assert.equal(segmentRectT(0,0,100,0,{x:20,y:-5,w:1,h:10}),.2);
  const high=bird('garca',105,100,3),near=bird('garca',130,100,2),far=bird('garca',165,100,1);
  high.alt=20;high.state='fly';const g=fixture(far,near,high);g.player.x=50;g.player.facing='right';
  Object.assign(g.items,{arco:1,flecha_ferro:3});
  assert(!g.shoot(high));assert.equal(g.bowTarget(),near);
  assert(g.shoot(far));g.shotsStep(1);assert(near._predated);assert(!far._predated);assert(!high._predated);
  assert(g.shoot(far));g.collision.add({x:110,y:65,w:2,h:35},'wall');g.shotsStep(1);assert(!far._predated);
  assert(!g.shoot(far));assert.equal(g.huntActionFor(far).kind,'catchInfo');
  const low=bird('sanhaco',90,100,4);low.state='fly';low.alt=4;g.fauna.animals.push(low);
  assert(g.shoot(low));g.shotsStep(1);assert(low._predated);
});
test('Garça conclui plano de pesca antes de saciar fome e respeita renovação',()=>{
  const a=bird(),g=fixture(a),f=g.fauna;f.physics=g.agentPhysics;f.tileOk=()=>true;f.pickTarget=()=>null;f.waterAt=()=>null;
  Object.assign(a.mind.needs,{hunger:95,thirst:0,fatigue:0,social:0});
  assert(f.birdMindStep(a,.1,true));assert.equal(a.mind.goal,'forage');assert.equal(a.anim,'fish');assert.equal(a.mind.needs.hunger,95);
  for(let i=0;i<30;i++)f.birdMindStep(a,.1,true);
  assert.equal(a.mind.needs.hunger,50);assert.equal(f.foodCooldown.get('shore:3,3'),690);assert.equal(f.birdFoodAt(a),null);
});
test('Sanhaço prefere fruta madura com pouso válido; voo para recurso distante',()=>{
  const a=bird('sanhaco'),g=fixture(a),f=g.fauna;f.physics=g.agentPhysics;f.waterAt=()=>null;
  const green={id:'green',x:110,y:100,fruit:'green',fruitN:3},ripe={id:'ripe',x:170,y:100,fruit:'ripe',fruitN:3};
  f.resourceIndex={near:()=>[green,ripe]};
  f.physics.findFree=(a,x,y)=>({x,y});assert.equal(f.birdFoodAt(a).id,'ripe');
  Object.assign(a.mind.needs,{hunger:95,thirst:0,fatigue:0,social:0});
  assert(f.birdMindStep(a,.1,true));assert.equal(a.state,'fly');
  f.updateAnimal(a,a.flight.T,500,500);assert.equal(a.x,170);
  for(let i=0;i<21;i++)f.birdMindStep(a,.1,true);
  assert(a.mind.needs.hunger<95);assert.equal(ripe.fruitN,3);assert(f.foodCooldown.has('ripe'));
});
test('Alarme avisa outra ave sem retransmissão; fuga escolhe ponto longe da ameaça',()=>{
  const a=bird('sanhaco',100,100,1),b=bird('sanhaco',65,100,2),g=fixture(a,b),f=g.fauna;
  f.physics=g.agentPhysics;f.sounds=g.sounds;f._player=g.player;g.player.x=130;a.facing=1;b.facing=-1;
  f.pickTarget=(a)=>({x:a.x-250,y:a.y});f.updateAnimal(a,.02,130,100);
  assert.equal(a.state,'fly');assert.equal(f.sounds.events.filter(e=>e.kind==='bird_alarm').length,1);
  f.updateAnimal(b,.02,130,100);assert.equal(b.state,'fly');assert.equal(f.sounds.events.filter(e=>e.kind==='bird_alarm').length,1);
  let i=0;f.pickTarget=()=>[{x:230,y:100},{x:20,y:100}][i++%2];
  assert.deepEqual(f.escapeLanding(a,{x:130,y:100}),{x:20,y:100});
});
