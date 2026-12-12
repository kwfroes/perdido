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
const {remember}=await import('../../js/systems/agentMind.js');
const old=process.env.OLD_TEST_SAVE?(await parsePortableImport(fs.readFileSync(process.env.OLD_TEST_SAVE))).data:null;
const w=await generateWorld(parseCode(old?.code||regionCode('V5-E-1808-1997','O')).code);
if(old)assert.equal(worldFingerprint(w),old.fingerprint);
const reopen=save=>new Session({world:w,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save,deferBindings:true});
const S=reopen(old),p=S.player,f=S.fauna;
if(old){const map=new Map(f.animals.map(q=>[q.id,q]));for(const q of old.agents.animals)if(map.has(q.id))assert.equal(map.get(q.id).species,q.species);}
S.clock.setMinutes(153*1440+6*60);S.applyCalendar();S.weather.force=null;S.weather.update(S.clock.minutes,0);
const foxes=f.animals.filter(q=>q.species==='graxaim_do_campo'),birds=f.animals.filter(q=>q.species==='gralha_azul');
assert.ok(foxes.length&&birds.length&&S.assets.animals.graxaim_do_campo.width);
let a,spot;
outer:for(const q of foxes)for(const sign of [1,-1])for(const off of [80,100,65]){
 const z={x:q.x+sign*off,y:q.y+5};if(S.footFreeOnLand(z.x,z.y)&&!S.waterDepthAt(z.x,z.y)){a=q;spot=z;break outer;}
}
assert.ok(a);Object.assign(p,spot,{swimming:false,wading:false,inWater:false});p.facing=spot.x>a.x?'left':'right';p.setPosture('crawl');
S.items.cabaca_cheia=6;S.items.kit_fogueira=2;S.items.kit_abrigo=2;S.items.madeira=40;S.vitals.heal();
Object.assign(a.mind.needs,{hunger:80,thirst:12,fatigue:10,social:10});
S.regionAtlas.reveal(p.x,p.y,S.clock.minutes);S.regionAtlas.reveal(a.x,a.y,S.clock.minutes);
const snap=JSON.parse(JSON.stringify(S.serialize()));assert.ok(validateSave(snap).ok);
const file=await makePortableExport(snap);assert.deepEqual((await parsePortableImport(file.bytes)).data,snap);
const R=reopen(snap);assert.equal(R.fauna.animals.filter(q=>q.species===a.species).length,foxes.length);
f.physics=S.agentPhysics;f.nav=S.agentNav;f.sounds=S.sounds;f.resourceIndex=S.index;f.minutes=S.clock.minutes;f.hour=6;f.night=false;f.rain=false;f._player=p;
Object.assign(p,{x:a.x+700,y:a.y+700});
// Procura por uma mancha natural alcançável; consume de verdade sem inventário.
const forage=foxes.map(q=>[q,f.foodAt(q)]).find(([,q])=>q);assert.ok(forage);
const [forager,food]=forage;
Object.assign(forager, {x:food.x,y:food.y,_food:food,_thinkT:999});
Object.assign(forager.mind.needs,{hunger:95,thirst:0,fatigue:0});forager.mind.goal='forage';
for(let i=0;i<25;i++)f.mindStep(forager,.1,p.x,p.y,true);
assert.ok(forager.mind.needs.hunger<95&&f.foodCooldown.has(food.id));
// Posição controlada: presa na direção de visão, em chão livre.
const bird=birds[0];let pair;
outer2:for(let y=2;y<w.H-2;y++)for(let x=2;x<w.W-2;x++){
 const q={x:x*32+16,y:y*32+20},r={x:q.x+12,y:q.y};
 if(S.footFreeOnLand(q.x,q.y)&&S.footFreeOnLand(r.x,r.y)&&f.tileOk(bird,r.x,r.y)&&f.perceived(q,r.x,r.y)){pair=[q,r];break outer2;}
}
assert.ok(pair);Object.assign(p,{x:pair[0].x+700,y:pair[0].y+700});Object.assign(a,pair[0],{facing:1,_senseFace:[1,0],_thinkT:0});Object.assign(bird,pair[1],{facing:-1,_senseFace:[-1,0],state:'idle',alt:0,lift:0,flight:null,_predated:false,_playerSenseT:0});
Object.assign(a.mind.needs,{hunger:98,thirst:0,fatigue:0});a.mind.goal='routine';a.mind.hold=0;a.mind.plan=null;a.mind.memory={};a._food=null;
f.physics.set(a,...a.def.foot,'animal');
// A ave percebe a ameaça real e tenta voar. Não pode ser capturada durante voo.
f.updateAnimal(bird,.01,p.x,p.y);assert.equal(bird.lastThreat.x,a.x);assert.ok(bird.state==='fly'||bird.fleeT>0);
bird.state='fly';bird.alt=20;bird.lift=0;a.mind.goal='hunt';a._thinkT=999;remember(a.mind,'prey',{id:bird.id,x:bird.x,y:bird.y},f.minutes,10);
f.mindStep(a,.01,p.x,p.y,true);assert.ok(!bird._predated);
// A captura real exige que esteja no chão e dentro de alcance/visão.
Object.assign(a,pair[0],{_thinkT:0,_senseFace:[1,0]});Object.assign(bird,pair[1],{state:'idle',alt:0,lift:0,flight:null,fleeT:0});a.mind.goal='routine';a.mind.hold=0;a.mind.plan=null;
f.mindStep(a,.01,p.x,p.y,true);assert.equal(bird._predated,true);assert.ok(a.mind.needs.hunger<98);assert.ok(bird._returnAt>f.minutes);
const persisted=JSON.parse(JSON.stringify(S.serialize()));assert.ok(validateSave(persisted).ok);const D=reopen(persisted);assert.ok(D.fauna.animals.find(q=>q.id===bird.id)._predated);
if(process.env.EXPORT_TEST_SAVE)fs.writeFileSync(process.env.EXPORT_TEST_SAVE,file.bytes);
console.log('OK | graxaim, save anterior, comida natural, voo de fuga, caça/saciedade e persistência. Local',Math.floor(spot.x/32),Math.floor(spot.y/32));
for(const q of [G,S,R,D]){q.terminal.dispose();q.cmd.dispose();}
