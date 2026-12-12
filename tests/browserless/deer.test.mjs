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
const {renewWildlife}=await import('../../js/systems/ecology.js');
const {animalSenses}=await import('../../js/engine/perception.js');
const {worldFingerprint}=await import('../../js/save/worldState.js');
const old=process.env.OLD_TEST_SAVE?(await parsePortableImport(fs.readFileSync(process.env.OLD_TEST_SAVE))).data:null;
const w=await generateWorld(parseCode(old?.code||regionCode('V5-E-1808-1997','O')).code);
if(old)assert.equal(worldFingerprint(w),old.fingerprint);
const reopen=save=>new Session({world:w,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save,deferBindings:true});
const S=reopen(old),p=S.player,f=S.fauna;
S.clock.setMinutes(153*1440+6*60);S.applyCalendar();S.weather.force=null;S.weather.update(S.clock.minutes,0);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const deer=f.animals.filter(q=>q.species==='veado_campeiro');assert.ok(deer.length>5);
let a,b,spot;
outer:for(const d of deer.sort((a,b)=>dist(a,p)-dist(b,p)))for(const sign of [1,-1]){
 const q={x:d.x+sign*65,y:d.y+4};if(!S.footFreeOnLand(q.x,q.y)||S.waterDepthAt(q.x,q.y))continue;
 const peer=deer.find(x=>x!==d&&x.herd===d.herd&&dist(x,d)<120);if(!peer)continue;a=d;b=peer;spot=q;break outer;
}
assert.ok(a);Object.assign(p,spot,{swimming:false,wading:false,inWater:false});p.facing=spot.x>a.x?'left':'right';
p.setPosture('crawl');S.items.adaga=1;S.items.arco=1;S.items.flecha_ferro=20;S.items.lanca_ferro=1;S.items.vara=1;S.items.anzol_ferro=10;S.items.minhoca=20;S.items.cabaca_cheia=6;S.items.madeira=50;S.items.kit_fogueira=3;S.items.kit_abrigo=2;S.activeHand='arco';S.ensureDur();S.vitals.heal();
S.regionAtlas.reveal(p.x,p.y,S.clock.minutes);S.regionAtlas.reveal(a.x,a.y,S.clock.minutes);
const snap=JSON.parse(JSON.stringify(S.serialize()));assert.ok(validateSave(snap).ok);
const R=reopen(snap),ra=R.fauna.animals.find(q=>q.id===a.id);assert.equal(ra.herd,a.herd);assert.equal(ra.sheet,a.sheet);
const file=await makePortableExport(snap);assert.deepEqual((await parsePortableImport(file.bytes)).data,snap);
// The perceived threat's position is a snapshot, while audibility belongs to the emitter.
f.physics=S.agentPhysics;f.nav=S.agentNav;f.sounds=S.sounds;f._player=p;f.night=false;f.hour=6;f.minutes=S.clock.minutes;
S.sounds.clear();const origin={x:a.x+100,y:a.y+10},e=S.sounds.emit(a,'herd_alarm',a.x,a.y,175,1.2);e.threat={...origin};
const heard=S.sounds.hear(null,b,animalSenses(b),{filter:e=>e.kind==='herd_alarm'});
assert.ok(heard);assert.deepEqual(heard.threat,origin);a.x+=4;assert.deepEqual(heard.threat,origin);a.x-=4;
// Receptor fora do alcance do jogador reage ao aviso local sem retransmitir.
Object.assign(p,{x:b.x+700,y:b.y+700});b._playerSenseT=0;f.updateAnimal(b,.02,p.x,p.y);assert.equal(b._herdAlarmHeard,e.id);assert.equal(b.state,'flee');assert.deepEqual(b.lastThreat,origin);assert.equal(S.sounds.events.filter(q=>q.kind==='herd_alarm').length,1);
// Actual hunt/loot and ecological renewal on persisted ID.
const meat=S.items.carne_veado||0,hide=S.items.couro_cru||0;
assert.equal(S.hurtAnimal(a,2),false);assert.equal(a.hp,2);
assert.ok(S.hurtAnimal(a,2));assert.equal(S.items.carne_veado,meat+3);assert.equal(S.items.couro_cru,hide+1);assert.ok(S.caught.has(a.id));assert.ok(S.ecologyRenewals.get(a.id)>S.clock.minutes);
const cooked=S.items.veado_assado||0,stove={lit:true,fuel:120,kind:'fogao',coal:0};const action=S.fireOptions(stove).find(q=>q.op==='roast'&&q.item==='carne_veado');assert.ok(action);S.fireAct(stove,action);
assert.equal(S.items.veado_assado,cooked+1);
const dead=JSON.parse(JSON.stringify(S.serialize()));assert.ok(validateSave(dead).ok);
const D=reopen(dead);assert.ok(!D.fauna.animals.some(q=>q.id===a.id));D.clock.setMinutes(D.ecologyRenewals.get(a.id)+1);assert.ok(renewWildlife(D,{absent:true}));assert.equal(D.fauna.animals.find(q=>q.id===a.id).herd,a.herd);
if(process.env.EXPORT_TEST_SAVE)fs.writeFileSync(process.env.EXPORT_TEST_SAVE,file.bytes);
console.log('OK | sessão, save, grupo/alarme, caça, couro, carne assada e renovação. Grupo',a.herd,'local',Math.floor(spot.x/32),Math.floor(spot.y/32));
for(const q of [G,S,R,D]){q.terminal.dispose();q.cmd.dispose();}
