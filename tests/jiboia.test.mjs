import assert from 'node:assert/strict';
import {readPng} from './lib/png.mjs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {SERPENT_WALK} from '../js/data/serpentSprites.js';
import {boaStep,trackSerpent,drawSerpent} from '../js/systems/serpents.js';
import {Fauna} from '../js/systems/fauna.js';
import {AgentPhysics,overlaps} from '../js/engine/agentPhysics.js';
import {AgentNavigation} from '../js/engine/agentNavigation.js';
import {CollisionWorld} from '../js/engine/collision.js';
import {ANIMALS} from '../js/data/animals.js';
import {makeMind} from '../js/systems/agentMind.js';
// 20 células distintas, com margem transparente e alpha binário.
{
 const atlas=readPng(fileURLToPath(new URL('../'+SERPENT_WALK.file,import.meta.url)));
 assert.deepEqual([atlas.width,atlas.height],SERPENT_WALK.size);
 const signatures=new Set();
 for(let row=0;row<5;row++)for(let col=0;col<4;col++){
  const bytes=[],bounds={minX:64,minY:64,maxX:-1,maxY:-1};let count=0;
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
   const p=atlas.at(col*64+x,row*64+y);bytes.push(...p);assert.ok(p[3]===0||p[3]===255);
   if(p[3]){count++;bounds.minX=Math.min(bounds.minX,x);bounds.maxX=Math.max(bounds.maxX,x);bounds.minY=Math.min(bounds.minY,y);bounds.maxY=Math.max(bounds.maxY,y);}
  }
  assert.ok(count>100&&bounds.minX>0&&bounds.minY>0&&bounds.maxX<63&&bounds.maxY<63);
  signatures.add(createHash('sha256').update(Buffer.from(bytes)).digest('hex'));
 }
 assert.equal(signatures.size,20);
}
const snake=()=>({id:5,x:100,y:100,def:ANIMALS.jiboia,species:'jiboia',rng:()=>.5,mind:makeMind(5),facing:1,anim:'idle'});
const prey=()=>({id:6,x:119,y:100,species:'calango',alt:0,lift:0,state:'idle'});
const setup=()=>{
 const a=snake(),q=prey();a.mind.needs.hunger=90;
 const f={_t:0,minutes:1200,animals:[a,q],events:[],collision:{query:()=>[]},present:q=>!q._predated,
  _player:{x:600,y:600},physics:{remove(){}},pickTarget:()=>({x:160,y:100}),
  step(a,x,y,s,dt){const d=Math.hypot(x-a.x,y-a.y);if(d<1)return 0;const m=Math.min(d,s*dt);a.x+=(x-a.x)/d*m;a.y+=(y-a.y)/d*m;return m;}};
 const tick=n=>{for(let i=0;i<n;i++){f._t+=.05;boaStep(f,a,.05,f._player.x,f._player.y);}};
 return {a,q,f,tick};
};
{
 const {a,q,f,tick}=setup();tick(2);assert.equal(a._boa.phase,'windup');q.x=155;tick(6);assert.ok(!q._predated);
}
{
 const {a,q,f,tick}=setup();tick(18);assert.ok(q._boaHeldUntil>f._t);tick(55);assert.ok(q._predated);assert.equal(a.anim,'digest');assert.equal(a.boaDigestUntil,3360);assert.equal(a.mind.needs.hunger,0);assert.equal(q._boaHeldUntil,undefined);
 a.mind.needs.hunger=99;tick(50);assert.ok(a.mind.needs.hunger<=15);assert.equal(a.anim,'digest');
}
{
 const {a,q,f,tick}=setup();q.state='fly';q.alt=10;tick(80);assert.ok(!q._predated);
}
{
 const {a,q,f,tick}=setup();f.collision.query=()=>[{x:109,y:80,w:4,h:40}];tick(80);assert.ok(!q._predated);assert.ok(!q._boaHeldUntil);
}
{
 const {a,q,f,tick}=setup();tick(18);f._player={x:112,y:100};tick(1);assert.ok(!q._boaHeldUntil);assert.equal(f.events[0].kind,'boaWarn');tick(16);assert.equal(f.events.filter(e=>e.kind==='boaBite').length,1);tick(20);assert.equal(f.events.filter(e=>e.kind==='boaBite').length,1);
}
{
 const {a,q,f,tick}=setup();f._player={x:112,y:100,swimming:true};tick(50);assert.equal(f.events.length,0);
}


{
 const {a,q,f,tick}=setup();f.onPredation=p=>{p._predated=true;f.animals=f.animals.filter(x=>x!==p);return true;};
 tick(73);assert(q._predated);assert(!f.animals.includes(q));assert.equal(a.boaDigestUntil,1200+8*60);
}

{
 const a=snake();a.anim='walk';
 const directions=[[2,0,'right',2,false],[2,2,'downRight',4,false],[0,2,'down',0,false],[-2,2,'downLeft',4,true],[-2,0,'left',2,true],[-2,-2,'upLeft',3,true],[0,-2,'up',1,false],[2,-2,'upRight',3,false]];
 for(const [dx,dy,dir,row,flip] of directions){
  const draws=[],scales=[],ctx={save(){},restore(){},translate(){},scale(...v){scales.push(v)},rotate(){assert.fail('sem rotação de sprite')},drawImage(...args){draws.push(args)}};
  const ox=a.x,oy=a.y;a.x+=dx;a.y+=dy;trackSerpent(a,ox,oy);
  assert.equal(a._serpentDir,dir);
  for(let phase=0;phase<4;phase++){
   a._serpentDistance=phase*4;assert.ok(drawSerpent(ctx,a,{}));
   assert.equal(draws[phase][1],phase*64);assert.equal(draws[phase][2],row*64);
  }
  assert.equal(scales.length,flip?4:0);assert.ok(scales.every(v=>v[0]===-1&&v[1]===1));
 }
 const prior=a._serpentDistance;trackSerpent(a,a.x,a.y);assert.equal(a._serpentDistance,prior);
 trackSerpent(a,a.x-80,a.y);assert.equal(a._serpentDistance,prior);
 a.anim='alert';assert.ok(!drawSerpent({},a,{}));
}
{
 const a=snake(),c=new CollisionWorld(512,512),physics=new AgentPhysics(c),nav=new AgentNavigation(physics);
 const f={physics,nav,collision:c,solid:()=>true,traversable:()=>true};
 physics.set(a,...a.def.foot,'animal');
 const ox=a.x,oy=a.y;const moved=Fauna.prototype.step.call(f,a,140,140,25,.05);
 assert.ok(a.x>ox&&a.y>oy&&Math.abs(moved-1.25)<.001,'diagonal real e velocidade normalizada');
 const wall=c.add({x:120,y:90,w:8,h:20},'tree');
 for(let i=0;i<400;i++){
  Fauna.prototype.step.call(f,a,170,100,25,.05);
  assert.ok(!overlaps(physics.bodies.get(a).rect,wall),'não atravessa obstáculo');
 }
 assert.ok(Math.hypot(a.x-170,a.y-100)<2,JSON.stringify(a));
}
console.log('OK | jiboia: emboscada, constrição, saciedade, defesa, 8 direções, diagonais reais, desvio e animação por distância');

// Integração com a percepção e a fuga reais da presa, em vez de alvo estático.
{
 const {Animal}=await import('../js/systems/fauna.js');
 const {SoundField}=await import('../js/engine/perception.js');
 const {boaVisibility}=await import('../js/systems/serpents.js');
 const {ObjectIndex}=await import('../js/engine/objectIndex.js');
 const {WorldObject}=await import('../js/entities/worldObject.js');
 const {OBJECT_DEFS}=await import('../js/data/objects.js');
 const makeWorld=(animals,objects=[],terrain=new Uint8Array(2500))=>{
  const collision=new CollisionWorld(1600,1600),physics=new AgentPhysics(collision),nav=new AgentNavigation(physics);
  const live=objects.map(o=>new WorldObject(o.type,o.x,o.y,{width:OBJECT_DEFS[o.type].sprite[0],height:OBJECT_DEFS[o.type].sprite[1]})).sort((a,b)=>a.y-b.y);
  for(const o of live)if(o.collider)collision.add(o.collider,o);
  const f=Object.assign(Object.create(Fauna.prototype),{world:{W:50,H:50,terrain,objects},resourceIndex:new ObjectIndex(live),collision,animals,props:[],events:[],night:false,hour:12,season:0,radius:520,minutes:720,sounds:new SoundField(),tileOk:()=>true,traversable:()=>true,playerSafe:true});
  const player={x:1400,y:1400};
  return {f,physics,tick(n){for(let i=0;i<n;i++){
   const dt=.05;f.minutes+=dt*2;f.sounds.advance(dt);physics.clear();f.prepareBodies(physics,nav,400,400,600,600);nav.beginFrame();f.update(dt,player,400,400,600,600);nav.endFrame();
   for(const a of animals){const body=physics.bodies.get(a);if(body)for(const o of live)if(o.collider)assert.ok(!overlaps(body.rect,o.collider),'colisão real preservada');}
  }}};
 };
 const boa=(seed=21)=>{const a=new Animal({id:1,species:'jiboia',x:700,y:700},null,null,seed);a.mind.needs.hunger=90;return a;};
 // A cobra deve largar o descampado para descansar ao lado de cada cobertura.
 for(const type of ['rock_l','bush_m','tree_mature']){
  const a=boa(),o={type,x:795,y:700},w=makeWorld([a],[o]);
  a.mind.needs.hunger=10;w.tick(240);
  assert.ok(Math.hypot(a.x-o.x,a.y-o.y)<50,JSON.stringify({type,x:a.x,y:a.y,phase:a._boa.phase}));
  assert.equal(a._boa.phase,'wait');assert.ok(a._boa.covered);assert.equal(boaVisibility(a),.20);
 }
 // Digestão: prefere cobertura sem voltar a caçar.
 {
  const a=boa(),o={type:'bush_m',x:790,y:700},w=makeWorld([a],[o]);a.boaDigestUntil=2880;
  w.tick(280);assert.ok(Math.hypot(a.x-o.x,a.y-o.y)<50);assert.equal(a.anim,'digest');assert.ok(a.mind.needs.hunger<=15);
 }
 // Sem cobertura, não inventa obstáculo nem fica bloqueada esperando.
 {
  const a=boa(),w=makeWorld([a]);a.mind.needs.hunger=10;w.tick(500);assert.ok(Math.hypot(a.x-700,a.y-700)>4);
 }
 // Em terra, presa incauta próxima pode ser apanhada. Uma presa atenta,
 // ou distante, não é obrigada a ser capturada.
 let captures=0,escapes=0;
 for(const species of ['teiu','calango','sarue'])for(const d of [19,40,60,90])for(const face of [-1,1]){
  const a=boa(),q=new Animal({id:2,species,x:700+d,y:700},null,null,31);q.facing=face;
  const w=makeWorld([a,q]);w.f.night=species==='sarue';w.f.hour=w.f.night?22:12;
  w.tick(600);if(q._predated)captures++;else escapes++;
 }
 assert.ok(captures>=3&&escapes>0,{captures,escapes});
 // Emboscada de fato: o calango se aproxima espontaneamente do arbusto,
 // com visão voltada para a cobra; ela não sai correndo atrás dele.
 {
  const a=boa(),q=new Animal({id:2,species:'calango',x:755,y:700},null,null,31);
  const w=makeWorld([a,q],[{type:'bush_m',x:700,y:675}]);
  Object.assign(q.mind.needs,{hunger:0,thirst:0,fatigue:0,social:0});
  Object.assign(q,{facing:-1,state:'walk',anim:'walk',target:{x:680,y:700},timer:10});
  w.tick(10);assert.ok(a._boa.covered);assert.equal(a._boa.phase,'wait');assert.equal(a.x,700);
  w.tick(120);assert.ok(q._predated,'emboscada junto ao arbusto deve capturar a presa incauta');
 }
 // Presa na água não é agarrada da margem (inclusive durante a aproximação).
 {
  const a=boa(),q=new Animal({id:2,species:'teiu',x:719,y:700},null,null,31);
  const terrain=new Uint8Array(2500);terrain[Math.floor((q.y-1)/32)*50+Math.floor(q.x/32)]=3;
  const w=makeWorld([a,q],[],terrain);q.facing=1;w.tick(1);assert.notEqual(a._boa.phase,'windup');assert.ok(!q._boaHeldUntil);
 }
 console.log('OK | cobertura real, digestão abrigada, terreno aberto e água; simulações integradas:',captures,'capturas /',escapes,'escapes');
}
