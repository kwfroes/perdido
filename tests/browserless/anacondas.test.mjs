import assert from 'node:assert/strict';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
import {renewWildlife} from '../../js/systems/ecology.js';
import {trackSerpent} from '../../js/systems/serpents.js';
import {anacondaLand,anacondaWater} from '../../js/systems/anacondas.js';
import {Canvas} from 'skia-canvas';
import {consumePrey,canHunt} from '../../js/systems/predation.js';
process.env.CODE='V9-E-1808-1997';process.env.W='800';process.env.H='480';
const {G,step,shot}=await import('./harness.mjs');
const f=G.fauna,p=G.player,j=f.animals.filter(a=>a.species==='sucuri'),a=j[0];
assert(j.length>=3&&G.assets.animals.sucuri&&G.assets.animals.sucuri_f);
// Frame source and actual native canvas output for all directions, ages and habitats.
const drawCalls=[],ctx={save(){},restore(){},beginPath(){},ellipse(){},fill(){},stroke(){},translate(){},scale(){},drawImage(...args){drawCalls.push(args);}};
const cv=new Canvas(200,200),real=cv.getContext('2d');
for(const juvenile of [false,true]){
 const q=Object.create(Object.getPrototypeOf(a));Object.assign(q,a);
 if(juvenile)q.sheet=a.def.young.sheet;
 let water;
 for(let y=-3;y<=3&&!water;y++)for(let x=-3;x<=3&&!water;x++)if(anacondaWater(f,a.x+x*32,a.y+y*32))water={x:a.x+x*32,y:a.y+y*32};
 assert(water);assert(f.traversable(q,water.x,water.y));
 for(const d of ['right','left','up','down'])for(const wet of [false,true]){
   Object.assign(q,wet?water:{x:a.x,y:a.y},{anim:wet?'swim':'walk',_anacondaDir:d,_anacondaDistance:5});
   f.drawEntity(ctx,q,G.assets);
   const call=drawCalls.at(-1),idx=d==='up'?5:d==='down'?9:1;
   assert.equal(call[0],G.assets.animals[q.sheet]);assert.equal(call[1],idx*q.cell[0]);
   real.clearRect(0,0,200,200);real.save();real.translate(100-q.x,100-q.y);f.drawEntity(real,q,G.assets);real.restore();
   assert(real.getImageData(0,0,200,200).data.some((v,i)=>i%4===3&&v>128));
 }
}
// A folha opcional lateral não deve mascarar uma instalação sem diagonais.
assert(G.assets.serpentWalk,'Atlas direcional da jiboia deve estar carregado');
const boa=f.animals.find(q=>q.species==='jiboia');assert(boa,'Jiboia presente na semente');
const clone=Object.create(Object.getPrototypeOf(boa));Object.assign(clone,boa,{anim:'walk',state:'walk'});
const dirs=[[2,0,'right',2,false],[2,2,'downRight',4,false],[0,2,'down',0,false],[-2,2,'downLeft',4,true],[-2,0,'left',2,true],[-2,-2,'upLeft',3,true],[0,-2,'up',1,false],[2,-2,'upRight',3,false]];
for(const [dx,dy,dir,row,flip] of dirs){
 clone.x+=dx;clone.y+=dy;trackSerpent(clone,clone.x-dx,clone.y-dy);assert.equal(clone._serpentDir,dir);
 for(let phase=0;phase<4;phase++){
  clone._serpentDistance=phase*4;
  const scales=[],spy={...ctx,scale(...v){scales.push(v);}};
  f.drawEntity(spy,clone,G.assets);
  const call=drawCalls.at(-1);assert.equal(call[0],G.assets.serpentWalk);assert.equal(call[1],phase*64);assert.equal(call[2],row*64);assert.equal(scales.length,flip?1:0);
  real.clearRect(0,0,200,200);real.save();real.translate(100-clone.x,100-clone.y);f.drawEntity(real,clone,G.assets);real.restore();
  assert(real.getImageData(0,0,200,200).data.some((v,i)=>i%4===3&&v>128));
 }
}
console.log('OK | folha direcional da jiboia carregada no motor, 32 quadros nas oito direções, diagonais e espelhos reais.');
// Margem -> água -> margem, com física/nav reais e sem ignorar obstáculos sólidos.
let route;
const valid=(x,y)=>f.traversable(a,x,y),keep=r=>r.owner!=='water';
for(const base of j)for(let dy=-8;dy<=8&&!route;dy++)for(let dx=-8;dx<=8&&!route;dx++){
 const x=base.x+dx*32,y=base.y+dy*32;
 if(!anacondaLand(f,x,y)||!f.physics.free(a,x,y,...a.def.foot,valid,true,keep))continue;
 for(const [u,v] of [[-32,0],[32,0],[0,-32],[0,32]]){
  if(!anacondaWater(f,x+u,y+v))continue;
  if([.25,.5,.75,1].every(t=>f.physics.free(a,x+u*t,y+v*t,...a.def.foot,valid,true,keep))){route={x,y,wx:x+u,wy:y+v};break;}
 }
}
assert(route);
const original={x:a.x,y:a.y,state:a.state,anim:a.anim};
Object.assign(a,{x:route.x,y:route.y,state:'flee',anim:'walk'});
for(let i=0;i<24;i++)f.step(a,route.wx,route.wy,56,.05);
assert(anacondaWater(f,a.x,a.y),'entrou na água pela física');
for(let i=0;i<24;i++)f.step(a,route.x,route.y,56,.05);
assert(anacondaLand(f,a.x,a.y),'voltou à margem pela física');
Object.assign(a,original);a._avoid=null;a._nav=null;
const old=JSON.parse(JSON.stringify(G.serialize()));old.agents.animals=old.agents.animals.filter(q=>q.species!=='sucuri');
const reopen=save=>new Session({world:G.world,assets:G.assets,renderer:G.renderer,input:G.input,save,deferBindings:true});
const L=reopen(old);assert.equal(L.fauna.animals.filter(q=>q.species==='sucuri').length,j.length);
let spot;
for(let y=-3;y<=3&&!spot;y++)for(let x=-3;x<=3&&!spot;x++)if(Math.hypot(x,y)>=2&&G.footFreeOnLand(a.x+x*32,a.y+y*32))spot={x:a.x+x*32,y:a.y+y*32};
assert(spot);Object.assign(p,spot,{swimming:false,wading:false,inWater:false});G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);step(4);
if(process.env.SUCURI_SHOT)await shot('V9-Sucuri',process.env.SUCURI_SHOT);
const hp=G.vitals.hp,poison=G.vitals.poison;p.swimming=true;
f.events.push({kind:'anacondaBite',a});G.faunaEvents();assert.equal(G.vitals.hp,hp-16);assert.equal(G.vitals.poison,poison);
const oldBoat=G.boat.state;G.boat.state='sailing';f.events.push({kind:'anacondaBite',a});G.faunaEvents();assert.equal(G.vitals.hp,hp-16);G.boat.state=oldBoat;p.swimming=false;
const raw=G.items.carne_sucuri||0;assert(G.hurtAnimal(a,6));assert.equal(G.items.carne_sucuri,raw+3);assert(G.caught.has(a.id));assert(!G.hurtAnimal(a,6));
G.clock.setMinutes(G.ecologyRenewals.get(a.id));assert(renewWildlife(G,{absent:true}));
const b=f.animals.find(q=>q.id===a.id);assert(b?.young&&b.hp===3&&b.sheet==='sucuri_f'&&anacondaLand(f,b.x,b.y));assert(b.life.origin==='birth');
const save=JSON.parse(JSON.stringify(G.serialize()));assert(validateSave(save).ok,validateSave(save).error);
const R=reopen(save),baby=R.fauna.animals.find(q=>q.id===a.id);assert.deepEqual(baby.life,b.life);assert.equal(baby.hp,3);
R.clock.setMinutes(baby.life.matureAt);renewWildlife(R,{absent:true});assert(!baby.young&&baby.hp===6&&baby.sheet==='sucuri');
const S=reopen(save),young=S.fauna.animals.find(q=>q.id===a.id),hide=S.items.couro_cru||0,meat=S.items.carne_sucuri||0;
assert(S.hurtAnimal(young,3));assert.equal(S.items.carne_sucuri,meat+1);assert.equal(S.items.couro_cru||0,hide);
const adult=R.fauna.animals.find(q=>q.species==='sucuri'&&!q.young),prey=R.fauna.animals.find(q=>q.species==='teiu');assert(prey);
consumePrey(R.fauna,adult,prey,R.clock.minutes);assert(!canHunt(adult,R.clock.minutes));assert(R.caught.has(prey.id));
const P=reopen(JSON.parse(JSON.stringify(R.serialize())));assert.equal(P.fauna.animals.find(q=>q.id===adult.id).mealUntil,adult.mealUntil);
for(const g of [G,L,R,S,P]){g.terminal.dispose();g.cmd.dispose();}
console.log('OK | sessão V9: gráficos carregados, save antigo, mordida na água, canoa, caça, nascimento, crescimento, loot e saciedade persistida.');
