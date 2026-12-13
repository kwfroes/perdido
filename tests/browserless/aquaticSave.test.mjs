import assert from 'node:assert/strict';
import {G,step} from './harness.mjs';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
import {canoeBudget,CANOE} from '../../js/systems/canoeWear.js';
const w=G.world,p=G.player,b=G.boat;
const reopen=save=>new Session({world:w,assets:G.assets,renderer:G.renderer,input:G.input,save,deferBindings:true});
const close=s=>{s.terminal.dispose();s.cmd.dispose();};
const copy=s=>JSON.parse(JSON.stringify(s.serialize()));
assert.deepEqual(CANOE.UPGRADE,{madeira_nobre:10,madeira:2,barra_ferro:4,corda:2});
assert(Math.abs(canoeBudget(w,true,true)-canoeBudget(w,true)*2)<=1);
assert.equal(canoeBudget(w,true,true,true),canoeBudget(w,false)*12);
// Real valid ocean swimming tile, not an arbitrary unsafe coordinate in a legacy save.
let water;
for(let y=4;y<w.H-4&&!water;y++)for(let x=4;x<w.W-4;x++){
 const px=x*32+16,py=y*32+22;
 if(w.waterKind[y*w.W+x]===1&&G.waterDepthAt(px,py)===4&&G.footFree(px,py)&&G.shorePath(px,py)){water={x:px,y:py};break;}
}
assert(water);Object.assign(p,water);G.updateWaterState();G.vitals.energy=62;G.vitals.hp=55;
let save=copy(G);assert.equal(save.player.water,true);assert(validateSave(save).ok);
let r=reopen(save);assert(r.player.swimming);assert.equal(r.player.x,save.player.x);assert.equal(r.player.y,save.player.y);assert.equal(r.vitals.energy,62);assert.equal(r.vitals.hp,55);close(r);
// A legacy save with no marker still uses the existing invalid-coordinate fallback.
const legacy=structuredClone(save);delete legacy.player.water;r=reopen(legacy);assert.equal(r.player.x,w.start.x);close(r);
assert(!validateSave({...save,boat:{...save.boat,state:'sailing'}}).ok);
// Grounded boat -> genuine break near shore. Restore drift instead of teleporting.
G.hideCanoe();G.makeBuiltCanoe(water.x,water.y,false);Object.assign(b,water,{state:'sailing'});Object.assign(p,water);G.canoe={max:1000,dur:1,built:true,reinforced:false,repairs:0,broken:false,warned:0};
G.breakCanoe();assert(G.wreck);assert.equal(b.state,'none');G.wreckStep(.25);
save=copy(G);assert.equal(save.boat.wreck,true);assert.equal(save.player.water,undefined);assert(validateSave(save).ok,validateSave(save).error);
r=reopen(save);assert(r.wreck);assert.equal(r.player.x,save.player.x);assert.equal(r.player.y,save.player.y);assert.equal(r.vitals.energy,save.vitals.energy);
assert(!validateSave({...save,boat:{...save.boat,state:'sailing'}}).ok);
assert(!validateSave({...save,boat:{...save.boat,wear:{...save.boat.wear,broken:false}}}).ok);
for(let n=0;n<1000&&r.wreck;n++)r.wreckStep(.1);
assert(!r.wreck);assert(r.footFreeOnLand(r.player.x,r.player.y));const done=copy(r);assert.equal(done.boat.wreck,undefined);assert(validateSave(done).ok);close(r);
console.log('OK | durabilidade, nado, deriva, save antigo, validação semântica e chegada após recarga.');
