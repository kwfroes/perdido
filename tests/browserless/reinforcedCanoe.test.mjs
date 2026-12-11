import assert from 'node:assert/strict';
import fs from 'node:fs';
process.env.CODE='V3-E-1808-1997';process.env.W='800';process.env.H='480';
const {G,step}=await import('./harness.mjs');
const {RECIPES}=await import('../../js/data/items.js');
const {CANOE,canoeBudget}=await import('../../js/systems/canoeWear.js');
const {Session}=await import('../../js/game/session.js');
const {validateSave}=await import('../../js/save/saveData.js');
const {makePortableExport,parsePortableImport}=await import('../../js/save/portableSave.js');
const {travelOffer,prepareTravel}=await import('../../js/game/regionTravel.js');
const {generateWorld}=await import('../../js/world/index.js');
const p=G.player,b=G.boat;
const recipe=RECIPES.find(r=>r.item==='kit_canoa_reforcada');
Object.assign(G.items,recipe.needs,{machado_platina:1,remo:1});
const common=RECIPES.find(r=>r.item==='kit_canoa');
const found={x:G.canoeObj.x,y:G.canoeObj.y};G.hideCanoe();
let spot;for(let dy=-200;dy<=200&&!spot;dy+=8)for(let dx=-200;dx<=200&&!spot;dx+=8){
 const x=found.x+dx,y=found.y+dy;if(G.canPlace('canoe_reinforced',x,y).ok&&G.canPlace('canoe',x,y).ok&&G.footFreeOnLand(x,y+25))spot={x,y};
}
assert.ok(spot,'praia livre');
G.inventory.sel=G.inventory.recipeIdx().indexOf(RECIPES.indexOf(recipe));
const originalHomes=G.homes;G.homes=[];G.cheatBench=false;
p.x=spot.x;p.y=spot.y+25;G.syncCraftStations();
assert.equal(G.inventory.canCraft(recipe,G.items).ok,false,'água sem bancada');
const inland=G.world.start;
assert.ok(!b.launchPoint(inland.x,inland.y,true),'início longe da água');
G.homes=[{type:'bancada',x:inland.x,y:inland.y}];p.x=inland.x;p.y=inland.y;G.syncCraftStations();
assert.equal(G.inventory.nearBench,true);assert.equal(G.inventory.canCraft(recipe,G.items).ok,false,'bancada no interior');
assert.equal(G.craftSelected(),null);assert.equal(G.items.madeira_nobre,recipe.needs.madeira_nobre);
p.x=spot.x;p.y=spot.y+25;
G.homes=[{type:'bancada',...spot,inHouse:'teste'}];G.syncCraftStations();
assert.equal(G.nearBoatBench(true),false,'bancada dentro de casa não vale');
G.homes=[{type:'bancada',...spot}];G.syncCraftStations();
assert.ok(G.nearBoatBench(true));assert.ok(G.nearBoatBench(false));
assert.equal(G.inventory.canCraft(recipe,G.items).ok,true);
assert.equal(G.inventory.canCraft(common,{madeira:10,corda:4,machado_ferro:1}).ok,true);
p.x=inland.x;p.y=inland.y;assert.equal(G.craftSelected(),null,'validação na ação de fabricação');
p.x=spot.x;p.y=spot.y+25;assert.equal(G.craftSelected(),'kit_canoa_reforcada');assert.equal(G.items.kit_canoa_reforcada,1);
G.homes=originalHomes;
G.placing={item:'kit_canoa_reforcada',type:'canoe_reinforced',...spot,ok:true};G.placeStep(true);
assert.equal(G.canoeObj.type,'canoe_reinforced');assert.equal(G.canoe.max,canoeBudget(G.world,true,true));assert.equal(b.petCapacity,1);
assert.ok(!G.items.kit_canoa_reforcada);assert.ok(G.objects.includes(G.canoeObj));
p.x=spot.x;p.y=spot.y+25;G.interaction.target=G.canoeObj;assert.ok(G.boatAction());assert.equal(b.sailing,true);assert.ok(b.fits(b.x,b.y));
assert.ok(b.petSeat());step(1);
const save=G.serialize();assert.equal(save.boat.wear.reinforced,true);assert.ok(validateSave(save).ok);
const invalid=structuredClone(save);invalid.boat.wear.reinforced='true';assert.equal(validateSave(invalid).ok,false);
const packed=await makePortableExport(save);assert.deepEqual((await parsePortableImport(packed.bytes)).data,JSON.parse(JSON.stringify(save)));
const reopen=new Session({world:G.world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save,deferBindings:true});
assert.equal(reopen.boat.reinforced,true);assert.equal(reopen.canoeObj.type,'canoe_reinforced');assert.equal(reopen.boat.sailing,true);reopen.terminal.dispose();reopen.cmd.dispose();
// Upgrade on land: no new kit and no second boat.
G.hideCanoe();G.makeBuiltCanoe(spot.x,spot.y,true);G.canoe={max:10000,dur:5000,built:true,repairs:1,broken:false,warned:0};p.x=spot.x;p.y=spot.y+25;
Object.assign(G.items,CANOE.UPGRADE);G.cheatBench=false;assert.match(G.upgradeReason(),/bancada perto de água/);G.cheatBench=true;
assert.equal(G.upgradeReason(),'');assert.ok(G.upgradeCanoe());assert.equal(G.canoe.max,20000);assert.equal(G.canoe.dur,15000);assert.equal(G.objects.filter(o=>o.type==='canoe_reinforced').length,1);
assert.equal(G.upgradeCanoe(),false);assert.equal(G.objects.filter(o=>o.type==='canoe_reinforced').length,1);
b.state='sailing';G.hideCanoe();b.x=G.world.W*32-80;p.x=b.x;G.vitals.energy=100;G.vitals.water=100;
let offer;for(let y=128;y<G.world.H*32-128;y+=32){b.y=p.y=y;offer=travelOffer(G);if(offer?.plan&&!offer.blocked)break;}
assert.ok(offer?.plan&&!offer.blocked);assert.ok(b.fits(b.x,b.y));assert.ok(G.serialize().boat.wear.reinforced);
const staged=await prepareTravel(JSON.parse(JSON.stringify(G.serialize())),offer,{generate:generateWorld});
assert.equal(staged.save.boat.wear.reinforced,true);assert.equal(staged.save.boat.wear.max,G.canoe.max);assert.ok(validateSave(staged.save).ok);
const arrival=new Session({world:staged.world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save:staged.save,deferBindings:true});
assert.equal(arrival.boat.reinforced,true);assert.ok(arrival.boat.fits(arrival.boat.x,arrival.boat.y));arrival.terminal.dispose();arrival.cmd.dispose();
if(process.env.EXPORT_TEST_SAVE){
 Object.assign(G.items,{madeira:30,madeira_nobre:24,barra_ferro:12,corda:20,remo:1,machado_platina:1,cabaca_cheia:4});G.ensureDur();
 G.canoe.max=canoeBudget(G.world,true,true);G.canoe.dur=G.canoe.max;G.canoe.warned=0;
 const out=G.serialize();assert.ok(validateSave(out).ok);const file=await makePortableExport(out);fs.writeFileSync(process.env.EXPORT_TEST_SAVE,file.bytes);
}
console.log('OK | fabricação, montagem, colisão, embarque, upgrade, persistência, formato portátil e chegada regional');
