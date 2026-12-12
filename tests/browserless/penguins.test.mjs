import assert from 'node:assert/strict';
import fs from 'node:fs';
process.env.CODE='V5-E-1808-1997';process.env.W='960';process.env.H='540';
const {G}=await import('./harness.mjs');
const {Session}=await import('../../js/game/session.js');
const {generateWorld}=await import('../../js/world/index.js');
const {parseCode}=await import('../../js/world/seed.js');
const {regionCode}=await import('../../js/world/regions.js');
const {parsePortableImport,makePortableExport}=await import('../../js/save/portableSave.js');
const {validateSave}=await import('../../js/save/saveData.js');
const {worldFingerprint}=await import('../../js/save/worldState.js');
const {penguinWater,penguinLand,penguinSubmerged}=await import('../../js/systems/penguins.js');
const old=process.env.OLD_TEST_SAVE?(await parsePortableImport(fs.readFileSync(process.env.OLD_TEST_SAVE))).data:null;
const w=await generateWorld(parseCode(old?.code||regionCode('V5-E-1808-1997','O')).code);
if(old)assert.equal(worldFingerprint(w),old.fingerprint);
const reopen=save=>new Session({world:w,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save,deferBindings:true});
const S=reopen(old),p=S.player,f=S.fauna,species='pinguim_magalhaes';
const penguins=f.animals.filter(q=>q.species===species);assert.ok(penguins.length&&S.assets.animals[species].width);
if(old){const map=new Map(f.animals.map(q=>[q.id,q]));for(const q of old.agents.animals)if(map.has(q.id))assert.equal(map.get(q.id).species,q.species);}
const clock=(day,hour)=>{S.clock.setMinutes(day*1440+hour*60);S.applyCalendar();f.minutes=S.clock.minutes;};
clock(112,9);assert.ok(penguins.every(a=>!f.present(a)));
clock(157,9);assert.ok(penguins.every(a=>f.present(a)));
let a,spot;
outer:for(const q of penguins)for(const sign of [1,-1])for(const off of [80,96,112]){
 const z={x:q.x+sign*off,y:q.y+6};if(S.footFreeOnLand(z.x,z.y)&&!S.waterDepthAt(z.x,z.y)&&f.perceived(q,z.x,z.y)){a=q;spot=z;break outer;}
}
assert.ok(a&&spot);Object.assign(p,spot,{swimming:false,wading:false,inWater:false});p.facing=spot.x>a.x?'left':'right';p.setPosture('crawl');
S.items.cabaca_cheia=6;S.items.kit_fogueira=2;S.items.kit_abrigo=2;S.items.madeira=40;S.items.vara=1;S.items.anzol_ferro=8;S.items.minhoca=16;S.ensureDur();S.vitals.heal();
Object.assign(a.mind.needs,{hunger:88,thirst:15,fatigue:10,social:10});
S.regionAtlas.reveal(p.x,p.y,S.clock.minutes);S.regionAtlas.reveal(a.x,a.y,S.clock.minutes);
const snap=JSON.parse(JSON.stringify(S.serialize()));assert.ok(validateSave(snap).ok);
const file=await makePortableExport(snap);assert.deepEqual((await parsePortableImport(file.bytes)).data,snap);
const R=reopen(snap);assert.equal(R.fauna.animals.filter(q=>q.species===species).length,penguins.length);
f.physics=S.agentPhysics;f.nav=S.agentNav;f.sounds=S.sounds;f._player=p;f.night=false;f.rain=false;f.hour=9;
Object.assign(p,{x:a.x+700,y:a.y+700});S.agentPhysics.clear();S.agentPhysics.set(a,...a.def.foot,'animal');
const step=()=>{S.agentNav.beginFrame();f.updateAnimal(a,.05,p.x,p.y);S.agentPhysics.sync(a);S.agentNav.endFrame(128,3);assert.ok(f.traversable(a,a.x,a.y));};
const initial=a.mind.needs.hunger;let wet=false,ate=false,dived=false,far=false,submerged=null;
for(let i=0;i<1600;i++){step();if(penguinWater(f,a.x,a.y)){wet=true;assert.equal(a.anim,'swim');const i=Math.floor((a.y-1)/32)*w.W+Math.floor(a.x/32);if(f.fields.dLand[i]>4)far=true;if(penguinSubmerged(a)){dived=true;submerged={x:a.x,y:a.y};assert.notEqual(f.nearest(a.x,a.y,4)?.target,a);}}if(a.mind.needs.hunger<initial-20){ate=true;break;}}
assert.ok(wet&&ate,'pinguim deve entrar no mar e obter alimento');
assert.ok(dived,'pesca inclui mergulho');
assert.ok(penguinWater(f,a.x,a.y));
// Renderização usa o atlas original, recortando o corpo na superfície
// e deixando apenas a silhueta translúcida quando totalmente submerso.
const calls=[],ctx={globalAlpha:1,save(){},restore(){},beginPath(){},ellipse(){},stroke(){},arc(){},fill(){},drawImage(...args){calls.push({args,alpha:this.globalAlpha});}};
const originalDepth=a._penguinDepth;a._penguinDepth=.3;f.drawEntity(ctx,a,S.assets);
assert.ok(calls.at(-1).args[4]<34&&calls.at(-1).alpha===1);
a._penguinDepth=1;f.drawEntity(ctx,a,S.assets);assert.ok(calls.at(-1).alpha<.2&&calls.at(-1).args[6]>a.y-16);a._penguinDepth=originalDepth;
// A preparação da física não pode tratar a água do mar como parede
// nem expulsar o pinguim para a praia.
const wetPos={x:a.x,y:a.y};S.agentPhysics.clear();
f.prepareBodies(S.agentPhysics,S.agentNav,a.x-100,a.y-100,200,200);
assert.ok(S.agentPhysics.bodies.has(a));assert.ok(penguinWater(f,a.x,a.y));assert.ok(Math.hypot(wetPos.x-a.x,wetPos.y-a.y)<2);
const wetSnap=JSON.parse(JSON.stringify(S.serialize()));assert.ok(validateSave(wetSnap).ok);
const W=reopen(wetSnap),wa=W.fauna.animals.find(q=>q.id===a.id);assert.ok(penguinWater(W.fauna,wa.x,wa.y));
// Após a pesca o animal não volta imediatamente à terra.
const afterFish={x:a.x,y:a.y},at=a._penguinWaterT;let travel=0,resurfaced=false;
for(let i=0;i<400;i++){const ox=a.x,oy=a.y;step();assert.ok(penguinWater(f,a.x,a.y));travel+=Math.hypot(a.x-ox,a.y-oy);if(!penguinSubmerged(a))resurfaced=true;const tile=Math.floor((a.y-1)/32)*w.W+Math.floor(a.x/32);if(f.fields.dLand[tile]>4)far=true;}
assert.ok(travel>100&&a._penguinWaterT>=at+19&&resurfaced,'continua nadando e volta à superfície');
assert.ok(far,'exploração marinha ultrapassa a faixa antiga de quatro tiles');
f.night=true;f.hour=22;a.mind.needs.fatigue=90;
let land=false;for(let i=0;i<1600;i++){step();if(penguinLand(f,a.x,a.y)){land=true;break;}}
assert.ok(land,'pinguim deve sair do mar para repousar');
clock(193+(a.herd%4),9);f.night=false;f.hour=9;a._penguinWait=0;
let departed=false;for(let i=0;i<1600;i++){step();if(penguinWater(f,a.x,a.y)&&a.mind.goal==='migrate'){departed=true;break;}}
assert.ok(departed);
clock(212,9);assert.ok(penguins.every(a=>!f.present(a)));
clock(224+45,9);assert.ok(penguins.every(a=>f.present(a)));
if(process.env.EXPORT_TEST_SAVE)fs.writeFileSync(process.env.EXPORT_TEST_SAVE,file.bytes);
console.log('OK | transição real terra-mar, natação e alimentação, save no mar, retorno, migração e reimportação. Costa',Math.floor(spot.x/32),Math.floor(spot.y/32));
for(const q of [G,S,R,W]){q.terminal.dispose();q.cmd.dispose();}
