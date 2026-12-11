import assert from 'node:assert/strict';
import fs from 'node:fs';
process.env.CODE='V3-E-1808-1997';process.env.W='800';process.env.H='480';
const {G,step,shot}=await import('./harness.mjs');
const {Session}=await import('../../js/game/session.js');
const {validateSave}=await import('../../js/save/saveData.js');
const {travelOffer,prepareTravel}=await import('../../js/game/regionTravel.js');
const {generateWorld}=await import('../../js/world/index.js');
const {makePortableExport,parsePortableImport}=await import('../../js/save/portableSave.js');
const {transferredId}=await import('../../js/save/regionState.js');
const json=g=>JSON.parse(JSON.stringify(g.serialize()));
const reopen=(world,save)=>new Session({world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save,deferBindings:true});
const cat=G.fauna.animals.find(a=>a.species==='gato'),dog=G.fauna.animals.find(a=>a.species==='cachorro_do_mato');
assert.ok(cat&&dog);
const initialCatId=cat.id;
const bond=(a,name)=>{a.familiarity={trust:90,day:1,feeds:4,lastFed:G.clock.minutes};a.companion={bonded:true,name,mode:'follow',anchor:{x:a.x,y:a.y},last:{x:a.x,y:a.y}};};
bond(cat,'Jaci');bond(dog,'Caju');dog.companion.mode='wait';
const old=G.canoeObj;G.hideCanoe();let spot;
for(let dy=-180;dy<=180&&!spot;dy+=8)for(let dx=-180;dx<=180&&!spot;dx+=8){
 const x=old.x+dx,y=old.y+dy;if(G.canPlace('canoe_reinforced',x,y).ok&&G.footFreeOnLand(x,y+25))spot={x,y};
}
assert.ok(spot);
G.makeBuiltCanoe(spot.x,spot.y,true,true);G.canoe={max:200000,dur:180000,built:true,reinforced:true,repairs:0,broken:false,warned:0};G.items.remo=1;
G.player.x=spot.x;G.player.y=spot.y+25;G.agentPhysics.clear();
const land=G.petLandPoint(cat,G.player,48);assert.ok(land);Object.assign(cat,land);cat._blockedSpawn=false;cat.fleeT=0;
const dogLand=G.petLandPoint(dog,{x:G.player.x,y:G.player.y+35},64);if(dogLand){Object.assign(dog,dogLand);dog.companion.anchor={...dogLand};dog.companion.last={...dogLand};}G.items.madeira=24;G.items.corda=12;G.items.cabaca_cheia=4;G.items.madeira_nobre=12;G.items.barra_ferro=8;G.items.machado_platina=1;G.ensureDur();
assert.ok(G.petCanBoard(cat));assert.ok(G.boardWithPet(cat));assert.equal(G.boatPassenger(),cat);assert.equal(cat.companion.aboard,true);
assert.equal(G.fauna.solid(cat),false);assert.equal(G.fauna.visible(cat.x-50,cat.y-50,cat.x+50,cat.y+50).includes(cat),false);
assert.equal(G.boardWithPet(dog),false);assert.equal(G.boatPassenger(),cat);
G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);G.render();if(process.env.EXPORT_TEST_SAVE)await shot('perdido_pet_aboard');
const snap=json(G);assert.ok(validateSave(snap).ok,validateSave(snap).error);
const bad=structuredClone(snap);bad.boat.wear.reinforced=false;assert.equal(validateSave(bad).ok,false);
const reload=reopen(G.world,snap);assert.equal(reload.boatPassenger().companion.name,'Jaci');assert.equal(reload.boatPassenger().id,cat.id);reload.terminal.dispose();reload.cmd.dispose();
const portable=await makePortableExport(snap);assert.deepEqual((await parsePortableImport(portable.bytes)).data,snap);
const edge=(s,side)=>{const b=s.boat;b.state='sailing';b.x=side==='L'?s.world.W*32-80:80;s.player.x=b.x;s.vitals.energy=100;s.vitals.water=100;for(let y=128;y<s.world.H*32-128;y+=32){b.y=s.player.y=y;s.syncBoatPassenger(0);const offer=travelOffer(s,side==='L'?'L':'C');if(offer&&!offer.blocked)return offer;}throw Error('no edge');};
let offer=edge(G,'L');const before=json(G);
const staged=await prepareTravel(before,offer,{generate:generateWorld});
assert.ok(validateSave(staged.save).ok);const L=reopen(staged.world,staged.save),passenger=L.boatPassenger();
assert.ok(transferredId(passenger.id));assert.equal(passenger.companion.name,'Jaci');assert.equal(passenger.familiarity.trust,90);assert.ok(!L.companionList().some(a=>a.species==='cachorro_do_mato'));
const archive=L.regionAtlas.archives.C.state;
assert.ok(!archive.agents.animals.some(a=>a.id===initialCatId));assert.ok(archive.caught.includes(initialCatId));assert.ok(archive.agents.animals.find(a=>a.id===dog.id).companion);
assert.equal(before.agents.animals.find(a=>a.id===initialCatId).companion.aboard,true,'origem não mutada');
const dup=json(L);dup.atlas.archives.C.state.agents.animals.push(dup.agents.animals.find(a=>a.id===passenger.id));assert.equal(validateSave(dup).ok,false);
offer=edge(L,'C');const back=await prepareTravel(json(L),offer,{generate:async()=>G.world});const C=reopen(G.world,back.save);
assert.equal(C.boatPassenger().id,passenger.id);assert.equal(C.companionList().length,2);assert.ok(!C.fauna.animals.some(a=>a.id===initialCatId));
assert.ok(!C.regionAtlas.archives.L.state.agents.animals.some(a=>a.id===passenger.id));
C.boat.x=G.world.at?G.boat.launchPoint(spot.x,spot.y,true)[0]:0;C.boat.y=G.boat.launchPoint(spot.x,spot.y,true)[1];C.player.x=C.boat.x;C.player.y=C.boat.y;C.syncBoatPassenger(0);C.agentPhysics.clear();
assert.ok(C.disembarkWithPet(),'desembarque em terra segura');const pet=C.companionList().find(a=>a.species==='gato');assert.ok(!pet.companion.aboard);assert.ok(C.fauna.traversable(pet,pet.x,pet.y));assert.ok(Math.hypot(pet.x-C.player.x,pet.y-C.player.y)>=18);
const savedLand=json(C);const restoredLand=reopen(C.world,savedLand);assert.equal(restoredLand.companionList().find(a=>a.species==='gato').id,pet.id);restoredLand.terminal.dispose();restoredLand.cmd.dispose();
// Casa: chegada pela porta, descanso e saída sem sobreposição, inclusive com jogador dentro.
let hspot;const st=C.world.start;
for(let dy=-256;dy<=256&&!hspot;dy+=16)for(let dx=-256;dx<=256&&!hspot;dx+=16){const x=st.x+dx,y=st.y+dy;if(C.canPlace('casa_1',x,y).ok&&C.footFreeOnLand(x,y+26))hspot={x,y};}
assert.ok(hspot);const h=C.attachHome({type:'casa',...hspot});const door=C.housePetDoor(h);
Object.assign(pet,door);pet.mind.needs.hunger=20;pet.mind.needs.thirst=20;pet.fleeT=0;C.player.x=door.x;C.player.y=door.y+30;
C.weather.force='rain';C.weather.update(C.clock.minutes,1);assert.ok(C.companionShelterStep(pet,.1));assert.equal(pet.companion.shelter.house,h.id);assert.ok(!C.fauna.solid(pet));
assert.ok(C.enterHouse(h));C.syncPetShelters(.1,.1);C.render();assert.ok(pet.companion.shelter);assert.ok(validateSave(json(C)).ok);
const indoor=reopen(C.world,json(C));assert.equal(indoor.companionList().find(a=>a.species==='gato').companion.shelter.house,h.id);indoor.terminal.dispose();indoor.cmd.dispose();
C.leaveHouse();C.weather.force='clear';C.weather.update(C.clock.minutes,1);pet.companion.shelter.since=C.clock.minutes-20;C.syncPetShelters(.1,.1);assert.ok(!pet.companion.shelter);assert.ok(C.fauna.traversable(pet,pet.x,pet.y));
// Naufrágio: mesma identidade volta à margem, sem perder vínculo.
G.boat.x=G.boat.launchPoint(spot.x,spot.y,true)[0];G.boat.y=G.boat.launchPoint(spot.x,spot.y,true)[1];G.player.x=G.boat.x;G.player.y=G.boat.y;G.syncBoatPassenger(0);G.agentPhysics.clear();G.breakCanoe();assert.ok(!cat.companion.aboard);assert.ok(G.fauna.traversable(cat,cat.x,cat.y));assert.equal(cat.companion.mode,'wait');assert.ok(validateSave(json(G)).ok);
for(const s of [L,C]){s.terminal.dispose();s.cmd.dispose();}
if(process.env.EXPORT_TEST_SAVE){/* export a tested checkpoint with the boat and pet aboard */ const file=await makePortableExport(snap);fs.writeFileSync(process.env.EXPORT_TEST_SAVE,file.bytes);}
console.log('OK | embarque, capacidade, save, ida/volta sem duplicação, desembarque, casa autônoma e naufrágio');
