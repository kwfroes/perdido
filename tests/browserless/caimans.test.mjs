import assert from 'node:assert/strict';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
import {renewWildlife} from '../../js/systems/ecology.js';
import {caimanLand,caimanWater,caimanStep} from '../../js/systems/caimans.js';
import {capybaraWater} from '../../js/systems/capybaras.js';
import {consumePrey,canHunt} from '../../js/systems/predation.js';
process.env.CODE='V9-E-1808-1997';process.env.W='800';process.env.H='480';
const {G,step,shot}=await import('./harness.mjs');
const f=G.fauna,p=G.player,j=f.animals.filter(a=>a.species==='jacare'),a=j[0];
assert(j.length>=3&&G.assets.animals.jacare&&G.assets.animals.jacare_f);
// Motor escolhe o atlas original norte/sul tanto em terra como na água.
const drawCalls=[],ctx={save(){},restore(){},beginPath(){},ellipse(){},fill(){},stroke(){},drawImage(...args){drawCalls.push(args);}};
for(const kind of ['capivara','jacare']){
 const base=f.animals.find(q=>q.species===kind);assert(base);
 for(const juvenile of [false,true]){
  const q=Object.create(Object.getPrototypeOf(base));Object.assign(q,base);
  if(juvenile)q.sheet=base.def.young.sheet;
  for(const d of ['n','s']){
   q._senseFace=[0,d==='n'?-1:1];q.anim='walk';q.state='walk';f.drawEntity(ctx,q,G.assets);
   assert.equal(drawCalls.at(-1)[0],G.assets.animals[q.sheet+'_'+d]);
   const wet=kind==='jacare'?caimanWater:capybaraWater;let water=null;
   for(let y=-3;y<=3&&!water;y++)for(let x=-3;x<=3&&!water;x++)if(wet(f,base.x+x*32,base.y+y*32))water={x:base.x+x*32,y:base.y+y*32};
   assert(water);Object.assign(q,water,{anim:'swim',state:'swim'});f.drawEntity(ctx,q,G.assets);
   assert.equal(drawCalls.at(-1)[0],G.assets.animals[q.sheet+'_'+d]);
   assert(drawCalls.at(-1)[1]>=8*drawCalls.at(-1)[3]);
   Object.assign(q,{x:base.x,y:base.y});
  }
 }
}
const old=JSON.parse(JSON.stringify(G.serialize()));old.agents.animals=old.agents.animals.filter(q=>q.species!=='jacare');
const reopen=save=>new Session({world:G.world,assets:G.assets,renderer:G.renderer,input:G.input,save,deferBindings:true});
const L=reopen(old);assert.equal(L.fauna.animals.filter(q=>q.species==='jacare').length,j.length);
let spot;
for(let y=-3;y<=3&&!spot;y++)for(let x=-3;x<=3&&!spot;x++)if(Math.hypot(x,y)>=2&&G.footFreeOnLand(a.x+x*32,a.y+y*32))spot={x:a.x+x*32,y:a.y+y*32};
assert(spot);Object.assign(p,spot,{swimming:false,wading:false,inWater:false});G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);step(4);
if(process.env.CAIMAN_SHOT)await shot('V9-Jacare',process.env.CAIMAN_SHOT);
const hp=G.vitals.hp,poison=G.vitals.poison;p.swimming=true;
f.events.push({kind:'caimanBite',a});G.faunaEvents();assert.equal(G.vitals.hp,hp-24);assert.equal(G.vitals.poison,poison);
const oldBoat=G.boat.state;G.boat.state='sailing';f.events.push({kind:'caimanBite',a});G.faunaEvents();assert.equal(G.vitals.hp,hp-24);G.boat.state=oldBoat;p.swimming=false;
const raw=G.items.carne_jacare||0;assert(G.hurtAnimal(a,6));assert.equal(G.items.carne_jacare,raw+3);assert(G.caught.has(a.id));assert(!G.hurtAnimal(a,6));
G.clock.setMinutes(G.ecologyRenewals.get(a.id));assert(renewWildlife(G,{absent:true}));
const b=f.animals.find(q=>q.id===a.id);assert(b?.young&&b.hp===3&&b.sheet==='jacare_f'&&caimanLand(f,b.x,b.y));assert(b.life.origin==='birth');
const save=JSON.parse(JSON.stringify(G.serialize()));assert(validateSave(save).ok,validateSave(save).error);
const R=reopen(save),baby=R.fauna.animals.find(q=>q.id===a.id);assert.deepEqual(baby.life,b.life);assert.equal(baby.hp,3);
R.clock.setMinutes(baby.life.matureAt);renewWildlife(R,{absent:true});assert(!baby.young&&baby.hp===6&&baby.sheet==='jacare');
const S=reopen(save),young=S.fauna.animals.find(q=>q.id===a.id),hide=S.items.couro_cru||0,meat=S.items.carne_jacare||0;
assert(S.hurtAnimal(young,3));assert.equal(S.items.carne_jacare,meat+1);assert.equal(S.items.couro_cru||0,hide);
const adult=R.fauna.animals.find(q=>q.species==='jacare'&&!q.young),prey=R.fauna.animals.find(q=>q.species==='teiu');assert(prey);
consumePrey(R.fauna,adult,prey,R.clock.minutes);assert(!canHunt(adult,R.clock.minutes));assert(R.caught.has(prey.id));
const P=reopen(JSON.parse(JSON.stringify(R.serialize())));assert.equal(P.fauna.animals.find(q=>q.id===adult.id).mealUntil,adult.mealUntil);
for(const g of [G,L,R,S,P]){g.terminal.dispose();g.cmd.dispose();}
console.log('OK | sessão V9: gráficos carregados, save antigo, mordida na água, canoa, caça, nascimento, crescimento, loot e saciedade persistida.');
