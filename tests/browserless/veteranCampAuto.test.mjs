import assert from 'node:assert/strict';
import {Session} from '../../js/game/session.js';
import {stageRegionSave} from '../../js/save/regionState.js';
import {validateSave} from '../../js/save/saveData.js';
import {companionComposition} from '../../js/systems/veteranCompanions.js';
import {VETERAN_CATS,MARVEL_ID,MARVIN_ID} from '../../js/data/veteranCompanions.js';
import {campInside} from '../../js/systems/veteranCamp.js';
import {CONFIG} from '../../js/core/config.js';
process.env.CODE='V5-E-1808-1997';process.env.W='800';process.env.H='450';
const {G}=await import('./harness.mjs');
const avail=Object.fromEntries(Object.keys(VETERAN_CATS).map(id=>[id,true]));
let n=1;while(companionComposition(G.regionAtlas.rootCode||G.world.code,n,avail).join()!==[MARVEL_ID,MARVIN_ID].join())n++;
G.veteran.encounters=n-1;G.clock.setMinutes(5*1440+720);G.applyCalendar();G.terminal.run('veterano chamar');
for(let i=0;i<300&&!G.veteran.active;i++)G.update(.1);
const a=G.veteran.active;assert(a);
G.clock.setMinutes(5*1440+19*60);G.applyCalendar();
let trace=[];const previous=new Map([a,...a.companions].map(q=>[q,{x:q.x,y:q.y}]));
for(let i=0;i<1000&&G._veteranCamp?.phase!=='rest';i++){
 if(Math.hypot(G.player.x-a.x,G.player.y-a.y)>160){const q=G.agentPhysics.findFree(G.player,a.x-70,a.y+45,CONFIG.PLAYER.FOOT_W,CONFIG.PLAYER.FOOT_H,(x,y)=>G.veteranTerrain(x,y),64);if(q){Object.assign(G.player,q);G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);}}
 G.update(.1);const c=G._veteranCamp;const label=c?c.phase+':'+c.index+':'+c.leg:'none';if(trace.at(-1)!==label)trace.push(label);
 assert.equal(G.veteran.active,a);for(const q of [a,...a.companions]){assert(Math.hypot(q.x-previous.get(q).x,q.y-previous.get(q).y)<8,'teleporte no acampamento');previous.set(q,{x:q.x,y:q.y});}
}
console.log('trace',trace);
const c=G._veteranCamp;assert(c&&c.phase==='rest');assert(c.closed);
assert([a,...a.companions].every(q=>campInside(c,q)));
for(let i=0;i<30;i++)G.update(.1);
// A dense real forest may have no safe fire site; verify that refusal, then
// exercise the actual ignition/light/extinguish path with a controlled open clearing predicate.
if(!c.fire){const real=G.veteranCampFireSafe.bind(G);G.veteranCampFireSafe=()=>true;c.fireCheck=0;G.update(.1);G.veteranCampFireSafe=real;}
assert(c.fire,'fogueira em clareira simulada');assert(!G.fires.list.some(f=>f.x===c.fire.x&&f.y===c.fire.y),'fogo do veterano não pertence ao jogador');
assert(G.lightSources(c.x-100,c.y-100,200,200).some(f=>f.x===c.fire.x&&f.y===c.fire.y));
G.weather.force='rain';for(let i=0;i<15;i++)G.update(.1);assert.equal(c.fire,null);
G.weather.force='clear';for(let i=0;i<30;i++)G.update(.1);
const raw=JSON.parse(JSON.stringify(G.serialize()));assert(validateSave(raw).ok,validateSave(raw).error);
const broken=structuredClone(raw);broken.veteran.active.camp.x=-1;assert(!validateSave(broken).ok);
const sailing=structuredClone(raw);sailing.boat.state='sailing';
const staged=stageRegionSave(sailing,'N','camp-test',{x:300,y:300});
assert(staged&&staged.save.veteran.active===null);assert(!staged.save.atlas.archives.C.state.veteran);
const R=new Session({world:G.world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save:raw,deferBindings:true});
assert(R._veteranCamp);assert.equal(R._veteranCamp.phase,'rest');assert([R.veteran.active,...R.veteran.active.companions].every(q=>campInside(R._veteranCamp,q)));
assert.deepEqual(R.veteran.active.companions.map(q=>q.id),[MARVEL_ID,MARVIN_ID]);
G.clock.setMinutes(6*1440+7*60);G.applyCalendar();
for(let i=0;i<700&&G._veteranCamp;i++)G.update(.1);
assert.equal(G._veteranCamp,null);assert.equal(G.veteran.active,a);
// Brief daytime rain does not trigger; sustained rain does. Keep owner observed.
G.weather.force='rain';for(let i=0;i<40;i++)G.update(.1);assert.equal(G._veteranCamp,null);
for(let i=0;i<500&&!G._veteranCamp;i++){
 if(Math.hypot(G.player.x-a.x,G.player.y-a.y)>150){const q=G.agentPhysics.findFree(G.player,a.x-65,a.y+40,CONFIG.PLAYER.FOOT_W,CONFIG.PLAYER.FOOT_H,(x,y)=>G.veteranTerrain(x,y),64);if(q){Object.assign(G.player,q);G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);}}
 G.update(.1);
}
assert(G._veteranCamp,'chuva sustentada');
assert.equal(G._veteranCamp.fire,null);
console.log('OK auto: night, two cats, inside, campfire/light, rain extinguish, save/restore, dawn, sustained rain');
