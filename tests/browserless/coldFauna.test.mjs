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
const {fishAt}=await import('../../js/game/estuary.js');
const {FISH}=await import('../../js/data/items.js');
const {worldFingerprint}=await import('../../js/save/worldState.js');
const old=process.env.OLD_TEST_SAVE?(await parsePortableImport(fs.readFileSync(process.env.OLD_TEST_SAVE))).data:null;
const w=await generateWorld(parseCode(old?.code||regionCode('V5-E-1808-1997','O')).code);
if(old)assert.equal(worldFingerprint(w),old.fingerprint);
const reopen=save=>new Session({world:w,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save,deferBindings:true});
const S=reopen(old),p=S.player,f=S.fauna, birds=f.animals.filter(a=>a.species==='gralha_azul');
assert.ok(birds.length>0&&S.assets.animals.gralha_azul.width&&S.assets.peixe_truta.width);
S.clock.setMinutes(153*1440+9*60);S.applyCalendar();S.weather.force=null;S.weather.update(S.clock.minutes,0);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const bird=birds.sort((a,b)=>dist(a,p)-dist(b,p)).find(a=>S.footFreeOnLand(a.x,a.y+16));
assert.ok(bird);f.physics=S.agentPhysics;f.resourceIndex=S.index;f.minutes=S.clock.minutes;
const source=f.birdFoodAt(bird);assert.ok(source&&/^tree_araucaria|bush_frio|plant_campo_frio/.test(source.source.type));
Object.assign(bird.mind.needs,{hunger:95,thirst:0,fatigue:0,social:0});
assert.ok(f.birdMindStep(bird,.1,true));if(bird.flight)f.updateAnimal(bird,bird.flight.T,p.x+600,p.y+600);
for(let i=0;i<25;i++)f.birdMindStep(bird,.1,true);
assert.ok(bird.mind.needs.hunger<95);assert.ok(f.foodCooldown.has(source.id));
let shore,spot;const facing=['up','right','down','left'];
outer:for(let y=2;y<w.H-2;y++)for(let x=2;x<w.W-2;x++){
 const q={x:x*32+16,y:y*32+20};
 if(!S.footFreeOnLand(q.x,q.y))continue;
 if(dist(q,bird)>2500)continue;
 Object.assign(p,q,{swimming:false,wading:false,inWater:false});
 for(const dir of facing){p.facing=dir;const s=S.waterInFront();if(s&&fishAt(S,s)===FISH.truta){shore={...q,facing:dir};spot=s;break outer;}}
}
assert.ok(shore);Object.assign(p,shore);S.items.vara=1;S.items.anzol_ferro=6;S.items.minhoca=16;S.ensureDur();S.activeHand='vara';
assert.equal(S.fishTarget().label,'Pescar em água fria');const initial=S.items.file_peixe||0;
assert.ok(S.startFishing({spot}));assert.equal(S.fishing.F,FISH.truta);S.fishing.t=S.fishing.bite+.1;S.fishInput(true,{wasPressed:()=>false});assert.equal(S.items.file_peixe,initial+2);
assert.ok(S.catchFx.img==='peixe_truta');
// Deixar o save pronto para a pesca; o bando vizinho fica no mesmo habitat.
S.activeHand='vara';S.catchFx=null;S.state.toast=null;S.vitals.heal();S.regionAtlas.reveal(p.x,p.y,S.clock.minutes);S.regionAtlas.reveal(bird.x,bird.y,S.clock.minutes);
const snap=JSON.parse(JSON.stringify(S.serialize()));assert.ok(validateSave(snap).ok);const R=reopen(snap);
assert.equal(R.fauna.animals.filter(a=>a.species==='gralha_azul').length,birds.length);
assert.equal(R.fishTarget().label,'Pescar em água fria');
const file=await makePortableExport(snap);assert.deepEqual((await parsePortableImport(file.bytes)).data,snap);
// QA 0.4.4h: rotina autônoma sem estímulo do jogador, com física real.
const all=f.animals;f.nav=S.agentNav;f.sounds=S.sounds;f.rain=false;f.night=false;f.hour=9;
for(const species of ['gralha_azul','veado_campeiro','graxaim_do_campo']){
 const a=all.find(q=>q.species===species&&q!==bird);assert.ok(a);
 const start={x:a.x,y:a.y};f.animals=[a];f.sounds.events=[];a.state='idle';a.anim='idle';a.timer=0;
 Object.assign(a.mind.needs,{hunger:0,thirst:0,fatigue:0,social:0});a.mind.goal='routine';a.mind.plan=null;a.mind.hold=0;a._coldActivity=null;a.fleeT=0;
 const observer={x:start.x+800,y:start.y+800};let flew=false;
 f.hour=species==='graxaim_do_campo'?7:9;S.agentPhysics.clear();
 for(let k=0;k<500;k++){
  S.agentNav.beginFrame();f.prepareBodies(S.agentPhysics,S.agentNav,start.x-450,start.y-450,900,900);
  f.update(.05,observer,start.x-450,start.y-450,900,900);S.agentNav.endFrame(128,3);
  if(a.state==='fly')flew=true;
  if(a.state!=='fly')assert.ok(f.traversable(a,a.x,a.y),species+' em posição inválida');
 }
 assert.ok(a._coldActivity.distance>25&&a._coldActivity.travel>1,species+' não explorou sozinho');
 if(species==='gralha_azul')assert.ok(flew,'gralha deve realizar voo espontâneo');
 console.log('Autonomia:',species,Math.round(a._coldActivity.distance)+'px',Math.round(a._coldActivity.travel/a._coldActivity.time*100)+'% movimento');
}
f.animals=all;
if(process.env.EXPORT_TEST_SAVE)fs.writeFileSync(process.env.EXPORT_TEST_SAVE,file.bytes);
console.log('OK | sessão fria, pinhões e saciedade, vara/truta, sprite e reimportação. Pesca',Math.floor(p.x/32),Math.floor(p.y/32),'gralhas',Math.floor(bird.x/32),Math.floor(bird.y/32));
for(const q of [G,S,R]){q.terminal.dispose();q.cmd.dispose();}
