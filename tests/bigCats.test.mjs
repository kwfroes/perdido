import assert from 'node:assert/strict';
import {readPng} from './lib/png.mjs';
import {QUADRUPED_WALK,QUADRUPED_POSES} from '../js/data/quadrupedSprites.js';
import {bigCatStep,melanismChance,catVisibility,canObserveCat} from '../js/systems/bigCats.js';
import {ANIMALS} from '../js/data/animals.js';
import {makeMind} from '../js/systems/agentMind.js';
import {generateWorld} from '../js/world/index.js';
import {placeFauna} from '../js/world/fauna.js';
import {fileURLToPath} from 'node:url';
for(const kind of ['onca','onca_preta','sucuarana'])for(const spec of [QUADRUPED_WALK[kind],QUADRUPED_POSES[kind]]){
 const im=readPng(fileURLToPath(new URL('../'+spec.file,import.meta.url)));
 assert.deepEqual([im.width,im.height],spec.size);
 for(let row=0;row<5;row++)for(let col=0;col<im.width/spec.cell[0];col++){
  let n=0;
  for(let y=0;y<56;y++)for(let x=0;x<72;x++){
   const alpha=im.at(col*72+x,row*56+y)[3];assert.ok(alpha===0||alpha===255);
   if(alpha){n++;assert.ok(x>0&&x<71&&y>0&&y<55);}
  }
  assert.ok(n>100);
 }
}
assert.equal(melanismChance('CAATINGA'),.407);assert.equal(melanismChance('PANTANAL'),0);
function setup(){
 const a={id:1,x:100,y:100,homeX:100,homeY:100,def:ANIMALS.onca,species:'onca',rng:()=>.5,mind:makeMind(1),facing:1},q={id:2,x:128,y:100,species:'sarue',alt:0,lift:0};
 a.mind.needs.hunger=90;
 const f={minutes:500,_t:0,_player:{x:900,y:900},collision:{query:()=>[]},present:q=>!q._predated,animals:[a,q],events:[],physics:{remove(){}},
 pickTarget:()=>({x:160,y:100}),step(a,x,y,s,dt){const d=Math.hypot(x-a.x,y-a.y);if(d<1)return 0;const m=Math.min(d,s*dt);a.x+=(x-a.x)*m/d;a.y+=(y-a.y)*m/d;return m;}};
 const tick=n=>{for(let i=0;i<n;i++){f._t+=.05;bigCatStep(f,a,.05,f._player.x,f._player.y);}};
 return {a,q,f,tick};
}
{
 const {a,q,tick}=setup();tick(30);assert.ok(q._predated);assert.equal(a.mind.needs.hunger,0);assert.equal(a.state,'rest');assert.equal(q._returnAt,4820);
}
{
 const {a,q,f,tick}=setup();tick(2);q.x=170;f.collision.query=()=>[{x:139,y:70,w:5,h:80}];tick(50);assert.ok(!q._predated);
}
{
 const {a,q,tick}=setup();q.companion={bonded:true};tick(50);assert.ok(!q._predated);
}
{
 const {a,f,tick}=setup();f._player={x:121,y:100};tick(1);assert.equal(f.events[0].kind,'catWarn');tick(22);assert.equal(f.events.filter(e=>e.kind==='catStrike').length,1);tick(20);assert.equal(f.events.filter(e=>e.kind==='catStrike').length,1);
}
{
 const {a,f,tick}=setup();f._player={x:121,y:100};f.playerSafe=true;tick(40);assert.equal(f.events.length,0);
}
{
 const {a,f}=setup();const g={fauna:f,player:{x:145,y:100}};assert.ok(canObserveCat(g,a));f.collision.query=()=>[{x:120,y:70,w:5,h:80}];assert.ok(!canObserveCat(g,a));
 a._cat={phase:'stalk'};a.variant='melanistic';assert.ok(catVisibility(a,true)<catVisibility(a,false));
}
{
 const {a,q,f,tick}=setup();
 f.onPredation=p=>{p._predated=true;f.animals=f.animals.filter(x=>x!==p);return true;};
 tick(30);assert(q._predated);assert(!f.animals.includes(q));assert.equal(a.mealUntil,500+20*60);
 const next={...q,id:3,x:a.x+20,y:a.y,_predated:false};f.animals.push(next);a.mind.needs.hunger=100;
 tick(900);assert(!next._predated,'saciedade impede nova caça');
}
const w=await generateWorld({version:5,size:'E',seed:'1808-1997'}),f=placeFauna(w);
const cats=f.animals.filter(a=>ANIMALS[a.species].behavior==='bigcat');
assert.ok(cats.some(a=>a.species==='onca')&&cats.some(a=>a.species==='sucuarana'));
assert.deepEqual(placeFauna(w).animals.filter(a=>ANIMALS[a.species].behavior==='bigcat'),cats);
assert.ok(cats.length<=12);
for(const a of cats){assert.ok(Math.hypot(a.x-w.start.x,a.y-w.start.y)>=420);assert.ok(!w.reserved?.[Math.floor(a.y/32)*w.W+Math.floor(a.x/32)]);}
console.log('OK | grandes felinos: 120 células de atlas, variantes, semente, caça, saciedade, oclusão, proteção, aviso e defesa.',cats.map(a=>[a.species,a.variant]));
