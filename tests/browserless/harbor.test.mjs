import assert from 'node:assert/strict';
import fs from 'node:fs';
process.env.CODE='V3-E-1808-1997';process.env.W='1000';process.env.H='640';
const {G,shot}=await import('./harness.mjs');
const {Session}=await import('../../js/game/session.js');
const {validateSave}=await import('../../js/save/saveData.js');
const {makePortableExport,parsePortableImport}=await import('../../js/save/portableSave.js');
const {travelOffer,prepareTravel}=await import('../../js/game/regionTravel.js');
const {generateWorld}=await import('../../js/world/index.js');
const {RECIPES}=await import('../../js/data/items.js');
const {deck,YARD_COST,SAIL_COST}=await import('../../js/game/harbor.js');
const {canoeBudget}=await import('../../js/systems/canoeWear.js');
const json=g=>JSON.parse(JSON.stringify(g.serialize()));
const reopen=(world,save)=>new Session({world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save,deferBindings:true});
const p=G.player,b=G.boat,dirs=[[0,-1],[1,0],[0,1],[-1,0]];
G.items.machado_platina=1;G.items.remo=1;G.ensureDur();
const old=G.canoeObj;G.hideCanoe();G.cheatBench=true;
let pier,bench,land;
const check=(x,y,dir)=>{
 const q={x,y,dir,level:1,item:'kit_pier'},[dx,dy]=dirs[dir];
 if(G.pierReason(q)||!G.yardLaunch(q))return false;
 const a={x:x-dx*70,y:y-dy*70};if(!G.footFreeOnLand(a.x,a.y))return false;
 for(const off of [-48,48,-64,64]){const z={x:a.x-dy*off,y:a.y+dx*off};if(G.canPlace('bancada',z.x,z.y).ok&&G.boat.launchPoint(z.x,z.y,false,false)){pier=q;bench=z;land=a;return true;}}
};
for(let r=0;r<12000&&!pier;r+=256)for(let y=128;y<G.world.H*32-128&&!pier;y+=32)for(let x=128;x<G.world.W*32-128&&!pier;x+=32){if(Math.abs(x-old.x)>r||Math.abs(y-old.y)>r)continue;for(let i=0;i<4&&!pier;i++)check(x,y,i);}
assert.ok(pier,'local costeiro livre para o píer');console.log('pier',pier,bench,land);
G.attachHome({type:'bancada',...bench});G.cheatBench=false;Object.assign(p,land);
const recipe=RECIPES.find(r=>r.item==='kit_pier');Object.assign(G.items,recipe.needs);G.syncCraftStations();assert.ok(G.inventory.canCraft(recipe,G.items).ok);
G.items.kit_pier=1;assert.ok(G.placePier(pier));const h=G.harbors[0];assert.equal(G.waterDepthAt(h.x,h.y),0);assert.ok(G.footFreeOnLand(h.x,h.y));assert.ok(!b.fits(h.x,h.y));assert.ok(!G.items.kit_pier);
Object.assign(G.items,YARD_COST);assert.equal(G.yardReason(h),'');G.openHarbor(h);G.menu.choose(0);assert.equal(h.level,2);
Object.assign(G.items,SAIL_COST);assert.equal(G.sailReason(h),'');assert.ok(G.buildSail(h));assert.equal(b.petCapacity,2);assert.equal(G.canoe.max,canoeBudget(G.world,false)*12);assert.ok(b.fits(b.x,b.y));assert.equal(b.state,'moored');
Object.assign(p,{x:h.x,y:h.y});assert.equal(G.portForBoat().id,h.id);G.items.madeira=10;G.items.corda=10;G.canoe.dur=G.canoe.max*.25;
assert.equal(G.repairProfile().minutes,10);assert.equal(G.repairProfile().cost.madeira,1);G.startRepair(false);G.taskStep(10);assert.equal(G.canoeFrac,.75);assert.equal(G.items.madeira,9);
h.level=1;assert.equal(G.repairProfile().minutes,15);assert.equal(G.repairProfile().frac,.25);h.level=2;
const pets=['gato','cachorro_do_mato'].map(s=>G.fauna.animals.find(a=>a.species===s));assert.ok(pets.every(Boolean));G.agentPhysics.clear();
for(const [i,a] of pets.entries()){const q={x:p.x+(i?18:-18),y:p.y+18};Object.assign(a,q,{_blockedSpawn:false,fleeT:0});a.companion={bonded:true,name:i?'Caju':'Jaci',mode:'follow',anchor:{...q},last:{...q}};a.familiarity={trust:90,day:1,feeds:4,lastFed:G.clock.minutes};assert.ok(G.petCanBoard(a),'pet pronto '+a.species);}
assert.ok(G.boardWithPets(pets));assert.equal(G.boatPassengers().length,2);assert.notDeepEqual(b.petSeat(0),b.petSeat(1));
b.cargo.items.madeira=3;b.cabin=true;G.weather.force='rain';G.weather.update(G.clock.minutes,1);G.syncBoatPassenger(0);assert.ok(pets.every(a=>a.companion.cabin));assert.ok(G.envFor().rain===false&&G.envFor().storm===false);
const hold=b.x;b.update(.5,{isDown:k=>k==='KeyD'},false,{dx:2,dy:0});assert.equal(b.x,hold+1,'cabine não rema mas sofre deriva');
G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);G.render();if(process.env.EXPORT_TEST_SAVE)await shot('perdido_veleiro_cabine');
const snap=json(G);assert.ok(validateSave(snap).ok,validateSave(snap).error);const reload=reopen(G.world,snap);assert.equal(reload.boatPassengers().length,2);assert.equal(reload.boat.cabin,true);assert.equal(reload.boat.cargo.items.madeira,3);assert.equal(reload.harbors[0].level,2);reload.terminal.dispose();reload.cmd.dispose();
b.cabin=false;G.weather.force='clear';G.weather.update(G.clock.minutes,1);pets.forEach(a=>a.mind.needs.fatigue=0);G.syncBoatPassenger(0);assert.ok(pets.every(a=>!a.companion.cabin));
Object.assign(G.items,{madeira:100,madeira_nobre:50,corda:40,barra_ferro:32,fibra:70,lona:3,kit_pier:1,kit_bancada:1,cabaca_cheia:4,peixe_assado:8});const exportSnap=json(G);G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);G.render();if(process.env.EXPORT_TEST_SAVE)await shot('perdido_veleiro');
assert.ok(G.disembarkWithPet());assert.equal(b.state,'moored');assert.equal(G.boatPassengers().length,0);assert.ok(Math.hypot(pets[0].x-pets[1].x,pets[0].y-pets[1].y)>=24);
const anchored=json(G);assert.ok(validateSave(anchored).ok,validateSave(anchored).error);
const file=await makePortableExport(exportSnap);assert.deepEqual((await parsePortableImport(file.bytes)).data,exportSnap);
if(process.env.EXPORT_TEST_SAVE)fs.writeFileSync(process.env.EXPORT_TEST_SAVE,file.bytes);
const S=reopen(G.world,exportSnap);let offer;S.vitals.energy=100;S.vitals.water=100;S.boat.x=S.player.x=G.world.W*32-100;
for(let y=128;y<G.world.H*32-128;y+=32){S.boat.y=S.player.y=y;S.syncBoatPassenger(0);offer=travelOffer(S,'L');if(offer&&!offer.blocked)break;}
assert.ok(offer&&!offer.blocked);const staged=await prepareTravel(json(S),offer,{generate:generateWorld});assert.ok(validateSave(staged.save).ok);assert.equal(staged.save.agents.animals.filter(a=>a.companion?.aboard).length,2);assert.equal(staged.save.atlas.archives.C.state.harbors.length,1);assert.equal(staged.save.boat.cargo.items.madeira,3);
const L=reopen(staged.world,staged.save);L.vitals.energy=100;L.vitals.water=100;L.boat.x=L.player.x=100;let back;
for(let y=128;y<L.world.H*32-128;y+=32){L.boat.y=L.player.y=y;L.syncBoatPassenger(0);back=travelOffer(L,'C');if(back&&!back.blocked)break;}
assert.ok(back&&!back.blocked);const result=await prepareTravel(json(L),back,{generate:async()=>G.world});assert.ok(validateSave(result.save).ok);assert.equal(result.save.harbors[0].level,2);assert.equal(result.save.agents.animals.filter(a=>a.companion?.aboard).length,2);
L.terminal.dispose();L.cmd.dispose();S.terminal.dispose();S.cmd.dispose();
console.log('OK | píer, estaleiro, receitas, reparo, veleiro, cabine, dois pets, carga, save e travessia');
