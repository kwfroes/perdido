import assert from 'node:assert/strict';
import {G,step,tap,shot,pointer} from './harness.mjs';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
import {worldFingerprint} from '../../js/save/worldState.js';
import {ARRIVAL_GRACE,findArrival} from '../../js/game/arrival.js';
import {PROLOGUE_DURATION} from '../../js/game/prologue.js';
import {shoreFrame,validPrologueAtlas} from '../../js/data/prologueSprites.js';
import {CHARACTER_ORDER} from '../../js/data/characters.js';
const s=G;
if(process.env.REDUCED==='1'){
 assert(!s.prologue);assert(s.arrival&&s.footFreeOnLand(s.player.x,s.player.y));assert(s.onboarding.graceUntil>s.clock.minutes);
 step(2);assert(s.playTime>0);console.log('OK | redução de movimento: início direto, chegada e trégua preservadas.');process.exit(0);
}
assert(s.prologue,'execute com INTRO=1');
assert(s.arrival&&s.footFreeOnLand(s.player.x,s.player.y));
assert(!s.tideRisk(s.player.x,s.player.y-1));
const snap=s.serialize(),clock=s.clock.minutes;
assert.equal(s.fingerprint,worldFingerprint(s.world));assert.deepEqual(findArrival(s),s.arrival);
assert.equal(s.onboarding.graceUntil,clock+ARRIVAL_GRACE);
assert(validateSave(snap).ok,validateSave(snap).error);
assert(s.assets['float_'+s.prologue.def.canoe]);
assert(validPrologueAtlas(s.assets.prologue[s.player.characterId]));
for(const t of [2,5,8,11.5,15,17.5,18.5,19.5,21.5,23.5,24.5,26.5,29]){
 s.prologue.t=t;s.render();
 if(process.env.SHOTS)await shot('intro-'+s.player.characterId+'-'+t);
}
s.prologue.t=21.5;step(2);
assert.equal(s.clock.minutes,clock);
assert.equal(s.playTime,0);
assert.deepEqual(s.serialize().vitals,snap.vitals);
assert.deepEqual(s.serialize().delta,snap.delta);
assert.deepEqual(s.serialize().player,snap.player);
assert.deepEqual(s.serialize().items,snap.items);
const savedAtlas=s.assets.prologue[s.player.characterId];
const savedRoom=s.prologue.shoreRoom;
s.prologue.shoreRoom=true;
s.assets.prologue[s.player.characterId]=null;s.render();
s.assets.prologue[s.player.characterId]={width:1,height:1};s.render();
s.assets.prologue[s.player.characterId]=savedAtlas;
s.prologue.shoreRoom=false;s.render();
s.prologue.shoreRoom=savedRoom;
assert.equal(shoreFrame(17),0);assert.equal(shoreFrame(21.5),3);assert.equal(shoreFrame(26.5),6);
assert.deepEqual(s.serialize().player,snap.player);
if(process.env.SKIP_AT){s.prologue.t=Number(process.env.SKIP_AT);s.render();}
if(process.env.SKIP==='pointer'){
 const r=s.prologue.hit,k=s.renderer.uiScale;
 pointer('pointerdown',(r.x+5)*k,(r.y+5)*k);
}else if(process.env.SKIP==='touch'){
 s.touchMode=true;const r=s.prologue.hit;assert(s.tapAt(r.x+5,r.y+5));
}else if(process.env.SKIP==='natural'){
 s.prologue.t=0;let frames=0;while(s.prologue&&frames++<PROLOGUE_DURATION*10+10){step(1,100);assert.equal(s.clock.minutes,clock);}assert(frames>=PROLOGUE_DURATION*10-1&&frames<=PROLOGUE_DURATION*10+2);
}else tap(process.env.KEY||'Escape');
assert.equal(s.prologue,null);
assert.equal(s.clock.minutes,clock);
step(2);assert(s.playTime>0);
const loaded=new Session({world:s.world,assets:s.assets,renderer:s.renderer,input:s.input,save:snap,deferBindings:true,newGameArrival:true});
assert(!loaded.prologue);assert.equal(loaded.onboarding.graceUntil,s.onboarding.graceUntil);
assert.equal(loaded.player.x,snap.player.x);assert.equal(loaded.player.y,snap.player.y);
const legacy=structuredClone(snap);delete legacy.onboarding.graceUntil;delete legacy.onboarding;
const old=new Session({world:s.world,assets:s.assets,renderer:s.renderer,input:s.input,save:legacy,deferBindings:true,newGameArrival:true});
assert(!old.prologue);assert.equal(old.onboarding.graceUntil,0);assert.equal(old.player.x,snap.player.x);assert.equal(old.player.y,snap.player.y);
assert(CHARACTER_ORDER.includes(s.player.characterId));
console.log('OK |', s.player.characterId,s.arrival, 'prólogo, render, save, retomada', process.env.SKIP||'keyboard','atlas em espaço livre:',savedRoom);
