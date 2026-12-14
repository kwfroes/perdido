import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
import {makePortableExport,parsePortableImport} from '../../js/save/portableSave.js';
import {travelOffer,prepareTravel} from '../../js/game/regionTravel.js';
import {generateWorld} from '../../js/world/index.js';
import {regionById,REGIONS} from '../../js/world/regions.js';
import {transferredId} from '../../js/save/regionState.js';
process.env.CODE||='V5-E-1808-1997';process.env.W='800';process.env.H='450';
const {G}=await import('./harness.mjs');
const copy=s=>JSON.parse(JSON.stringify(s.serialize()));
const close=s=>{s.terminal.dispose();s.cmd.dispose();};
const open=(world,save)=>new Session({world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save,deferBindings:true});
let s=G;const cat=s.fauna.animals.find(a=>a.def.familiar&&s.fauna.traversable(a,a.x,a.y));
assert(cat,'a semente deve ter companheiro válido');
const id=cat.id,species=cat.species;
cat.familiarity={trust:90,day:1,feeds:4,lastFed:s.clock.minutes};
cat.companion={bonded:true,mode:'follow',name:'Caju',anchor:{x:cat.x,y:cat.y},last:{x:cat.x,y:cat.y}};
const old=s.canoeObj;s.hideCanoe();let spot;
for(let dy=-180;dy<=180&&!spot;dy+=8)for(let dx=-180;dx<=180&&!spot;dx+=8){
 const x=old.x+dx,y=old.y+dy;if(s.canPlace('canoe_reinforced',x,y).ok&&s.footFreeOnLand(x,y+25))spot={x,y};
}
assert(spot);s.makeBuiltCanoe(spot.x,spot.y,true,true);
s.canoe={max:200000,dur:180000,built:true,reinforced:true,repairs:0,broken:false,warned:0};
s.items.remo=1;s.items.madeira=23;s.player.x=spot.x;s.player.y=spot.y+25;s.agentPhysics.clear();
const land=s.petLandPoint(cat,s.player,48);assert(land);Object.assign(cat,land);cat._blockedSpawn=false;cat.fleeT=0;
assert(s.boardWithPet(cat));assert.equal(s.boatPassenger(),cat);
const firstIds=s.npcs.map(n=>n.id),fingerprint=s.fingerprint,report=[];
const route=['N','NO','O','SO','S','SE','L','NE','N','C'];
function offerFor(s,to){
 const from=regionById(s.regionAtlas.active),dest=regionById(to),dx=dest.x-from.x,dy=dest.y-from.y;
 assert.equal(Math.abs(dx)+Math.abs(dy),1);
 for(let t=128;t<s.world.W*32-128;t+=32){
  const x=dx?(dx>0?s.world.W*32-80:80):t,y=dy?(dy>0?s.world.H*32-80:80):t;
  Object.assign(s.boat,{x,y,state:'sailing'});Object.assign(s.player,{x,y});s.syncBoatPassenger(0);
  const o=travelOffer(s,to);if(o&&!o.blocked)return o;
 }
 throw Error('Sem borda navegável '+from.id+' → '+to);
}
let transferred;
for(const to of route){
 s.clock.setMinutes(s.clock.minutes+2*1440);s.vitals.energy=100;s.vitals.water=100;s.applyCalendar();
 const offer=offerFor(s,to),before=copy(s),t=performance.now();
 assert(validateSave(before).ok);
 const staged=await prepareTravel(before,offer,{generate:generateWorld});
 assert(validateSave(staged.save).ok,validateSave(staged.save).error);
 assert.equal(before.agents.animals.find(a=>a.companion?.aboard).companion.name,'Caju');
 const next=open(staged.world,staged.save),pet=next.boatPassenger();
 assert(pet&&pet.species===species&&pet.companion.name==='Caju'&&pet.familiarity.trust===90);
 assert(transferredId(pet.id));transferred??=pet.id;assert.equal(pet.id,transferred);
 assert.equal(next.regionAtlas.active,to);assert.equal(next.items.madeira,23);
 assert(!next.regionAtlas.pendingCatchup);assert(next.boat.fits(next.boat.x,next.boat.y));assert(!next.wreck);
 const saved=copy(next),valid=validateSave(saved);assert(valid.ok,valid.error);
 for(const a of Object.values(saved.atlas.archives))assert(!a.state.agents?.animals?.some(a=>a.id===transferred&&a.companion),'companheiro duplicado em arquivo regional');
 assert.equal(new Set(next.npcs.map(n=>n.id)).size,next.npcs.length);
 for(const v of next.villages)for(const k of ['food','water'])assert(Number.isFinite(v.pantry[k])&&v.pantry[k]>=0&&v.pantry[k]<=100);
 const replay=next.regionalCatchup;
 if(to==='C'||to==='N'&&report.length>1){assert(replay?.steps>0);assert(replay.simulated<=14*1440);}
 report.push({from:before.atlas.active,to,regions:Object.keys(saved.atlas.regions).length,archiveCount:Object.keys(saved.atlas.archives).length,
   elapsedReplay:replay?.elapsed||0,simulatedReplay:replay?.simulated||0,npcs:next.npcs.length,ms:Math.round(performance.now()-t)});
 console.log(JSON.stringify(report.at(-1)));
 close(s);s=next;
}
assert.equal(s.fingerprint,fingerprint);assert.equal(Object.keys(s.regionAtlas.regions).length,REGIONS.length);
assert.equal(Object.keys(s.regionAtlas.archives).length,8);assert(!s.fauna.animals.some(a=>a.id===id&&a.companion));assert(firstIds.every(id=>s.npcs.some(n=>n.id===id)));
const save=copy(s),portable=await makePortableExport(save);
assert.deepEqual((await parsePortableImport(portable.bytes)).data,save);
const r=open(s.world,save);assert.equal(r.boatPassenger().id,transferred);assert(!r.regionalCatchup);assert.equal(r.items.madeira,23);
assert.equal(Object.keys(r.regionAtlas.archives).length,8);close(r);close(s);
console.log('OK | 10 travessias preparados pelo motor, 9 regiões reais, companheiro único, 2 replays, save e portabilidade.');
