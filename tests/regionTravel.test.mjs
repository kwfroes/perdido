import assert from 'node:assert/strict';
import {REGIONS,regionalDirection,regionGuide,regionCode,boundaryPlan} from '../js/world/regions.js';
import {ARRIVAL_INSET,ARRIVAL_MAX_SHIFT,safeArrival,travelOffers,travelOffer} from '../js/game/regionTravel.js';
import {TERRAIN,WATER_KIND} from '../js/world/constants.js';
import {Boat} from '../js/systems/boat.js';
import {parseCode} from '../js/world/seed.js';
import {generateWorld} from '../js/world/index.js';
const ROOT='V3-E-1808-1997',N=400,T=32;
const synthetic=(water=true)=>{
 const terrain=new Uint8Array(N*N).fill(water?TERRAIN.WATER:TERRAIN.GRASS),waterKind=new Uint8Array(N*N).fill(water?WATER_KIND.SEA:WATER_KIND.NONE);
 return {W:N,H:N,terrain,waterKind,at:(x,y)=>terrain[y*N+x]};
};
const offer=(from,dx,dy,p)=>({dx,dy,plan:boundaryPlan(ROOT,from,dx,dy,p)});
const w=synthetic(), east=offer('C',1,0,200);
assert.deepEqual(safeArrival(w,east),{x:144,y:6416});
const dock={x:144,y:6400,dir:1,level:2};
const mooredArrival=safeArrival(w,east,true,true,[dock]);
assert.ok(mooredArrival&&Math.abs(mooredArrival.y-6400)>100,'portos arquivados não recebem casco sobre a plataforma');
assert.equal(safeArrival(w,east,true,true).x,144);
assert.equal(safeArrival(synthetic(false),east),null);
for(let x=0;x<10;x++)for(let y=199;y<=201;y++){w.terrain[y*N+x]=TERRAIN.GRASS;w.waterKind[y*N+x]=WATER_KIND.NONE;}
const shifted=safeArrival(w,east);
assert.ok(shifted&&Math.abs(Math.floor(shifted.y/T)-200)===3);
const blocked=synthetic(false);
for(let x=0;x<10;x++)for(let y=240;y<243;y++){blocked.terrain[y*N+x]=TERRAIN.WATER;blocked.waterKind[y*N+x]=WATER_KIND.SEA;}
assert.equal(safeArrival(blocked,east),null,'sem teleporte por toda a costa');
assert.equal(regionalDirection('C','NE'),null);
assert.deepEqual(regionGuide('C','L',200,200),{dx:1,dy:0,heading:'L',name:'Leste',to:'L',tiles:197});
assert.equal(regionGuide('C','N',200,2.5).tiles,0);
const b=new Boat(synthetic(),null);b.x=b.y=80;b.state='sailing';b.hasPaddle=true;
const mock={world:b.world,boat:b,regionAtlas:{enabled:true,rootCode:ROOT,active:'C',charts:{C:{}}},canoe:{built:true},builtCanoe:{},canoeFrac:1,vitals:{energy:100,water:100},overview:{worldView:{route:'N'}}};
assert.deepEqual(travelOffers(mock).map(x=>x.plan.to),['N','O']);
assert.equal(travelOffer(mock,'O').plan.to,'O');
assert.equal(travelOffer(mock,'L'),null);
mock.regionAtlas.active='NO';assert.equal(travelOffer(mock).blocked,'Limite do mundo');
mock.regionAtlas.enabled=false;assert.equal(travelOffer(mock),null);
// Todas as 24 rotas cardinais orientadas possíveis da grade real, gerada sob demanda.
// Um único mundo gerado por vez; verifica corredores na chegada e acesso de retorno (sem revelar atlas).
let checked=0;
for(const dest of REGIONS){
 const world=await generateWorld(parseCode(regionCode(ROOT,dest.id)).code,{yieldFn:async()=>{}});
 for(const from of REGIONS){
   const dir=regionalDirection(from.id,dest.id);if(!dir)continue;
   const o=offer(from.id,dir.dx,dir.dy,200),a=safeArrival(world,o);
   assert.ok(a,from.id+' → '+dest.id);
   assert.ok(new Boat(world,null).fits(a.x,a.y));
   for(const sail of [false,true]){const large=safeArrival(world,o,true,sail);assert.ok(large,'casco maior '+from.id+' → '+dest.id);assert.ok(new Boat(world,null).fits(large.x,large.y,true,sail));}
   const parallel=Math.floor((dir.dx?a.y:a.x)/T);
   assert.ok(Math.abs(parallel-200)<=ARRIVAL_MAX_SHIFT);
   const normal=dir.dx?a.x:a.y;
   assert.equal(normal,(dir.dx+dir.dy>0?ARRIVAL_INSET+.5:N-ARRIVAL_INSET-.5)*T);
   checked++;
 }
}
assert.equal(checked,24);
console.log('OK | 24 travessias cardinais, corredor, deslocamento limitado, rumo, cantos e limite exterior');
