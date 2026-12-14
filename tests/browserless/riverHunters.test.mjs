import assert from 'node:assert/strict';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
import {renewWildlife} from '../../js/systems/ecology.js';
import {RIVER_HUNTERS,riverLand,riverWater,riverFishSpot,riverHunterStep,takeRiverFish} from '../../js/systems/riverHunters.js';
import {applyLife,LIFE_PROFILES} from '../../js/systems/populationLife.js';
import {Canvas} from 'skia-canvas';
process.env.CODE='V9-E-1808-1997';process.env.W='800';process.env.H='480';
const {G,step}=await import('./harness.mjs');
const f=G.fauna;const cv=new Canvas(200,200),ctx=cv.getContext('2d');
const reopen=save=>new Session({world:G.world,assets:G.assets,renderer:G.renderer,input:G.input,save,deferBindings:true});
const previous=JSON.parse(JSON.stringify(G.serialize()));previous.agents.animals=previous.agents.animals.filter(q=>!RIVER_HUNTERS.includes(q.species));
const older=reopen(previous);
assert.equal(older.fauna.animals.filter(a=>RIVER_HUNTERS.includes(a.species)).length,30);
const babies=[];
for(const k of RIVER_HUNTERS){
 const candidates=f.animals.filter(q=>q.species===k);const a=candidates[0],spot=riverFishSpot(f,a);
 assert(spot&&G.assets.animals[a.sheet]&&G.assets.animals[a.def.young.sheet]);
 for(const young of [false,true]){
  const q=Object.create(Object.getPrototypeOf(a));Object.assign(q,a);
  if(young)applyLife(q,{origin:'birth',stage:'juvenile',parentId:candidates[1].id,bornAt:0,matureAt:LIFE_PROFILES[k].maturityDays*1440});
  for(const anim of (k==='lontra'?['walk','swim','dive','eat']:['idle','fly','dive','swim','eat','dry']))for(const dir of (k==='lontra'?['right','left','up','down']:['right','left'])){
   const wet=['swim','dive'].includes(anim);Object.assign(q,wet?spot.wet:spot.bank,{anim,state:anim==='fly'?'fly':anim,alt:anim==='fly'?20:0,_otterDir:dir,facing:dir==='left'?-1:1,animT:.3});
   ctx.clearRect(0,0,200,200);ctx.save();ctx.translate(100-q.x,100-q.y);f.drawEntity(ctx,q,G.assets);ctx.restore();assert(ctx.getImageData(0,0,200,200).data.some((v,i)=>i%4===3&&v>128),k+' '+anim);
  }
 }
 // Find a physically free crossing; walk and swim in the actual collision system.
 const original={x:a.x,y:a.y,state:a.state,anim:a.anim};
 let route;
 for(const base of candidates)for(let dy=-6;dy<=6&&!route;dy++)for(let dx=-6;dx<=6&&!route;dx++){
  const x=base.x+dx*32,y=base.y+dy*32,valid=(x,y)=>f.traversable(a,x,y),keep=r=>r.owner!=='water';
  if(!riverLand(f,x,y)||!f.physics.free(a,x,y,...a.def.foot,valid,true,keep))continue;
  for(const [u,v] of [[-32,0],[32,0],[0,-32],[0,32]])if(riverWater(f,x+u,y+v)&&[.25,.5,.75,1].every(t=>f.physics.free(a,x+u*t,y+v*t,...a.def.foot,valid,true,keep))){route={x,y,wx:x+u,wy:y+v};break;}
 }
 assert(route,k+' rota física');
 Object.assign(a,{x:route.x,y:route.y,state:'flee',anim:'walk'});
 for(let i=0;i<30;i++)f.step(a,route.wx,route.wy,56,.05);
 assert(riverWater(f,a.x,a.y),k+' entrou na água');
 for(let i=0;i<30;i++)f.step(a,route.x,route.y,56,.05);
 assert(riverLand(f,a.x,a.y),k+' voltou à margem');
 // Actual session hunt + birth, save and maturity.
 Object.assign(a,original);a._avoid=null;a._nav=null;
 const hp=LIFE_PROFILES[k].adultHP;assert(G.hurtAnimal(a,hp));assert(G.caught.has(a.id));assert(!G.hurtAnimal(a,hp));
 G.clock.setMinutes(G.ecologyRenewals.get(a.id));renewWildlife(G,{absent:true});
 if(LIFE_PROFILES[k].eggDays){
   const brood=G.ecologyBroods.get(a.id);assert(brood&&G.caught.has(a.id));
   const inc=reopen(JSON.parse(JSON.stringify(G.serialize())));assert.deepEqual(inc.ecologyBroods.get(a.id),brood);inc.terminal.dispose();inc.cmd.dispose();
   G.clock.setMinutes(brood.hatchAt);assert(renewWildlife(G,{absent:true}));
 }
 const b=f.animals.find(q=>q.id===a.id);assert(b?.young&&b.hp===LIFE_PROFILES[k].juvenileHP&&riverLand(f,b.x,b.y),k+' nascimento');assert.equal(b.life.origin,'birth');
 const saved=JSON.parse(JSON.stringify(G.serialize()));assert(validateSave(saved).ok);const S=reopen(saved),baby=S.fauna.animals.find(q=>q.id===b.id);
 assert.deepEqual(baby.life,b.life);assert(baby.young);assert.equal(baby.hp,LIFE_PROFILES[k].juvenileHP);
 S.clock.setMinutes(baby.life.matureAt);renewWildlife(S,{absent:true});assert(!baby.young&&baby.hp===LIFE_PROFILES[k].adultHP&&baby.sheet===k);
 S.terminal.dispose();S.cmd.dispose();
 babies.push({id:a.id,species:k});
 console.log('OK |',k,'sprites ambos os estágios, física, caça, nascimento, save e maturação.');
}
const a=f.animals.find(q=>q.species==='lontra'&&!q.young),spot=riverFishSpot(f,a);assert(spot);Object.assign(a,spot.wet,{state:'dive',anim:'dive'});
f.minutes=G.clock.minutes;assert(takeRiverFish(f,a,spot));assert(!G.huntable(a));
const save=JSON.parse(JSON.stringify(G.serialize()));assert(validateSave(save).ok,validateSave(save).error);
const R=reopen(save);assert.equal(R.fauna.foodCooldown.get(spot.id),f.foodCooldown.get(spot.id));
for(const {id} of babies){const b=f.animals.find(q=>q.id===id),q=R.fauna.animals.find(q=>q.id===id);assert.deepEqual(q.life,b.life);assert.equal(q.young,b.young);assert.equal(q.hp,b.hp);}
step(4);
for(const g of [G,older,R]){g.terminal.dispose();g.cmd.dispose();}
console.log('OK | sessão carregada, save antigo e novo, cooldown, crescimento e 6 folhas reais.');
