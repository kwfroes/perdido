import assert from 'node:assert/strict';
import fs from 'node:fs';
process.env.CODE='V4-E-1808-1997';process.env.W='960';process.env.H='540';
const {G,shot}=await import('./harness.mjs');
const {Session}=await import('../../js/game/session.js');
const {generateWorld}=await import('../../js/world/index.js');
const {parseCode}=await import('../../js/world/seed.js');
const {tideAt}=await import('../../js/world/tides.js');
const {RECIPES,STAGE_BY_TYPE}=await import('../../js/data/items.js');
const {Boat}=await import('../../js/systems/boat.js');
const {validateSave}=await import('../../js/save/saveData.js');
const {makePortableExport,parsePortableImport}=await import('../../js/save/portableSave.js');
const src=process.env.OLD_TEST_SAVE;if(!src)throw Error('Informe OLD_TEST_SAVE 0.4.3d');
const prev=(await parsePortableImport(fs.readFileSync(src))).data,w=await generateWorld(parseCode(prev.code).code);
const reopen=save=>new Session({world:w,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save,deferBindings:true});
const S=reopen(prev),t=S.tide,p=S.player,root=S.regionAtlas.rootCode,json=g=>JSON.parse(JSON.stringify(g.serialize()));
let low=Math.ceil(S.clock.minutes);while(tideAt(low,root).stage!==0)low++;
let high=low;while(tideAt(high,root).stage!==2)high++;
while(tideAt(high+90,root).stage===2)high++;
// Choose a tidal tile with safe solid contiguous access; search closest to previous save.
S.clock.setMinutes(low);S.tideStep();
const pts=[];for(let i=0;i<t.tier.length;i++)if(t.tier[i])pts.push(i);
const center=i=>({x:i%w.W*32+16,y:Math.floor(i/w.W)*32+16});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);pts.sort((a,b)=>dist(center(a),p)-dist(center(b),p));
let walk,land,house;
outer:for(const i of pts){
 const q={...center(i),kind:'walkway',item:'kit_walkway',level:1,dir:0};
 for(const j of t.neighbors(i)){
  if(t.potential(j)||w.terrain[j]===3)continue;
  const l=center(j);l.y+=8;Object.assign(p,l);if(!S.footFreeOnLand(l.x,l.y)||S.walkwayReason(q))continue;
  // Test the proposed platform with no permanent side effects; water collision disabled in this generation.
  S.harbors.push({...q});S._deckCount=-1;const h={x:q.x,y:q.y-21};
  const ok=S.canPlace('palafita_1',h.x,h.y).ok&&S.stiltInMangrove(h);
  S.harbors.pop();S._deckCount=-1;if(!ok)continue;
  walk=q;land=l;house=h;break outer;
 }
}
assert.ok(walk,'local de palafita + passarela');console.log('site',walk,land,house);
Object.assign(p,land);p.setPosture('stand');Object.assign(p,{swimming:false,inWater:false,wading:false});
S.cheatBench=true;const recipe=RECIPES.find(r=>r.item==='kit_walkway');Object.assign(S.items,recipe.needs);S.syncCraftStations();assert.ok(S.inventory.canCraft(recipe,S.items).ok);
S.items.kit_walkway=2;p.facing=walk.x>land.x?'right':walk.x<land.x?'left':walk.y<land.y?'up':'down';assert.ok(S.startPlacing('kit_walkway'));assert.equal(S.placing.x,walk.x);assert.equal(S.placing.y,walk.y);assert.ok(S.placing.ok,S.placing.why);S.placeStep(true);assert.equal(S.items.kit_walkway,1);assert.equal(S.placeWalkway(walk),false);assert.equal(S.items.kit_walkway,1);
assert.equal(S.nearHarbor(),null,'passarela não é estaleiro');assert.ok(!S.boat.fits(walk.x,walk.y));
S.items.kit_palafita=1;S.placing={item:'kit_palafita',type:'palafita_1',...house,ok:true};S.placeStep(true);
const h=S.homes.find(q=>q.type==='palafita_1'&&q.x===house.x&&q.y===house.y);assert.ok(h);assert.ok(!S.items.kit_palafita);
for(const name of ['palafita_2','palafita_3','palafita_4']){const st=STAGE_BY_TYPE[name];Object.assign(S.items,st.needs);S.buildDone({home:h,stage:st});}
assert.ok(S.skills.journal.includes('palafita'));
S.clock.setMinutes(high);S.tideStep();assert.equal(t.info.stage,2);
assert.ok(t.depth(t.index(walk.x,walk.y))>0);assert.equal(S.waterDepthAt(walk.x,walk.y+1),0);assert.equal(S.tideMudAt(walk.x,walk.y+1),1);
assert.ok(S.footFreeOnLand(walk.x,walk.y+1));
S.fauna.physics=S.agentPhysics;S.fauna.nav=S.agentNav;const deckPet=S.companionList()[0];if(deckPet){const old={x:deckPet.x,y:deckPet.y,state:deckPet.state,alt:deckPet.alt,lift:deckPet.lift};Object.assign(deckPet,{x:walk.x,y:walk.y+1,state:'walk',alt:0,lift:0,_compState:'tide',_tideTarget:{x:walk.x,y:walk.y+1}});assert.equal(S.fauna.tideEscape(deckPet,.1),false);assert.equal(deckPet._tideTarget,null);for(const j of t.neighbors(t.index(walk.x,walk.y)).filter(j=>t.flooded(j))){const q=center(j);assert.equal(S.fauna.traversable(deckPet,q.x,q.y+1),false);}Object.assign(deckPet,old);}
assert.ok(S.tideHud().next.minutes>0);assert.ok(!S.canPlace('fogueira',walk.x,walk.y+1).ok);
for(const a of S.companionList())assert.ok(S.fauna.traversable(a,walk.x,walk.y+1));
Object.assign(p,{x:walk.x,y:walk.y+1});assert.ok(S.enterHouse(h));assert.ok(S.leaveHouse(true));assert.equal(S.waterDepthAt(p.x,p.y),0);
const petSpots=[p];for(const a of S.companionList()){const q=S.petLandPoint(a,p,140,petSpots);assert.ok(q);S.putPetOnLand(a,q);petSpots.push(q);}
S.regionAtlas.reveal(p.x,p.y,S.clock.minutes);
Object.assign(S.items,{madeira:100,corda:40,kit_walkway:12,kit_palafita:1,kit_bancada:1,kit_canoa:1,remo:1});S.ensureDur();S.cheatBench=false;
S.state.toast=null;S.camera.snapTo(...S.camTarget(),S.renderer.width,S.renderer.height);S.render();
const snap=json(S);assert.ok(validateSave(snap).ok,validateSave(snap).error);assert.deepEqual(Object.keys(snap.atlas.regions).sort(),['C','S']);
const file=await makePortableExport(snap);assert.deepEqual((await parsePortableImport(file.bytes)).data,snap);
if(process.env.EXPORT_TEST_SAVE){fs.writeFileSync(process.env.EXPORT_TEST_SAVE,file.bytes);await shot('perdido_043f_palafita');}
const R=reopen(snap);assert.equal(R.fingerprint,prev.fingerprint);assert.equal(R.harbors.filter(q=>q.kind==='walkway').length,1);assert.equal(R.waterDepthAt(p.x,p.y),0);assert.ok(R.skills.journal.includes('palafita'));assert.ok(R.homes.find(q=>q.id===h.id&&q.type==='palafita_4'));
// Canoa simples tem calado para o trecho intermareal; reforçada não.
let channel;for(const i of pts){
 if(t.tier[i]!==1)continue;const q=center(i),b=R.boat;
 if(b.fits(q.x,q.y,false,false)&&!b.fits(q.x,q.y,true,false)&&!b.isWater(q.x,q.y)){channel=q;break;}
}
assert.ok(channel,'canal de maré navegável');assert.equal(R.boat.channelFactorAt(channel.x,channel.y),.78);R.hideCanoe();R.makeBuiltCanoe(channel.x,channel.y,false,false);Object.assign(R.boat,channel,{state:'sailing'});Object.assign(R.player,channel);Object.assign(R.canoe,{reinforced:false,sailboat:false,built:true,max:100000,dur:67000});R.boat.cargo={items:{},dur:{},cargo:true};
let nextLow=high;while(tideAt(nextLow,root).stage!==0)nextLow++;R.clock.setMinutes(nextLow);R.tideStep();assert.ok(R.boat.grounded);
const pos={x:R.boat.x,y:R.boat.y};R.boat.update(1,{isDown:k=>k==='KeyD'},false);assert.deepEqual({x:R.boat.x,y:R.boat.y},pos);
const grounded=json(R);if(process.env.EXPORT_GROUNDED_SAVE)fs.writeFileSync(process.env.EXPORT_GROUNDED_SAVE,(await makePortableExport(grounded)).bytes);assert.ok(validateSave(grounded).ok,validateSave(grounded).error);const Q=reopen(grounded);assert.ok(Q.boat.grounded&&Q.boat.sailing);assert.deepEqual({x:Q.boat.x,y:Q.boat.y},pos);
let nextHigh=nextLow;while(tideAt(nextHigh,root).stage!==2)nextHigh++;Q.clock.setMinutes(nextHigh);Q.tideStep();assert.ok(!Q.boat.grounded&&Q.boat.fits(pos.x,pos.y));
// Guardar e relançar a mesma canoa junto a uma margem permanente.
Q.clock.setMinutes(nextLow);Q.tideStep();const b=Q.boat;let storage;
outer:for(const i of pts){for(const j of t.neighbors(i)){
  if(t.potential(j)||w.terrain[j]===3)continue;
  const q=center(j);q.y+=4;Object.assign(Q.player,q);if(!Q.footFreeOnLand(q.x,q.y))continue;
  const launch=b.launchPoint(q.x,q.y,false,false);if(!launch||dist(q,{x:launch[0],y:launch[1]})>76)continue;
  Object.assign(b,{x:launch[0],y:launch[1],state:'moored'});if(Q.canoeStoragePoint()){storage=q;break outer;}
}}
assert.ok(storage,'margem para guardar');const wear=Q.canoe.dur;assert.ok(Q.storeCanoe());assert.equal(b.state,'beached');assert.equal(Q.canoe.dur,wear);assert.equal(Q.objects.filter(o=>o===Q.canoeObj).length,1);
const stored=json(Q);assert.ok(validateSave(stored).ok,validateSave(stored).error);const Z=reopen(stored);assert.equal(Z.boat.state,'beached');assert.equal(Z.canoe.dur,wear);assert.ok(Z.boat.board(Z.player));
for(const g of [G,S,R,Q,Z]){g.terminal.dispose();g.cmd.dispose();}
console.log('OK | passarela, palafita, preamar, pets, conquista, encalhe e save, guarda e relançamento');
