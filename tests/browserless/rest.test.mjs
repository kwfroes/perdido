import assert from 'node:assert/strict';
import {G as s,step,tap,hold,shot} from './harness.mjs';
import {TouchState,actLabel} from '../../js/ui/touchState.js';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
const p=s.player,T=new TouchState(s.input);
step(2);
let spot;
for(const tree of s.objects){
 if(!/tree_|juazeiro|umbuzeiro/.test(tree.type))continue;
 for(const dx of [-32,32,-26,26,0]){
  for(const dy of [-8,-16,0,8]){
   p.x=tree.x+dx;p.y=tree.y+dy;
   if(s.canRest()){spot={x:p.x,y:p.y};break;}
  }
  if(spot)break;
 }
 if(spot)break;
}
assert(spot,'árvore real com sombra e área livre');step(2);assert(s.canRest());
p.facing='left';s.vitals.energy=40;
const clock=s.clock.minutes,energy=s.vitals.energy;
tap('KeyR');step(40);
assert(s.isResting&&s.restPose.seated);assert.equal(actLabel(s),'Levantar');assert(s.restPose.flip);assert.equal(p.x,spot.x);assert.equal(p.y,spot.y);
assert(s.clock.minutes>clock);assert(s.vitals.energy>energy);assert(!s.fauna.playerSafe);
if(process.env.SHOTS)await shot('rest-seated-'+p.characterId);
const save=s.serialize();assert(validateSave(save).ok);assert(!('restPose' in save.player));
const resumed=new Session({world:s.world,assets:s.assets,renderer:s.renderer,input:s.input,save,deferBindings:true});
assert(!resumed.isResting);assert.equal(resumed.player.x,save.player.x);assert.equal(resumed.player.y,save.player.y);
tap('KeyR');step(40);assert(!s.isResting);
T.tap('KeyR');step(40);assert(s.restPose.seated);
T.setStick(40,0,58);step(40);T.releaseStick();assert(!s.isResting);assert(p.x!==spot.x||p.y!==spot.y);
p.x=spot.x;p.y=spot.y;step(2);T.tap('KeyR');step(40);assert(s.isResting);tap('KeyE');step(40);assert(!s.isResting);
p.x=spot.x;p.y=spot.y;step(2);tap('KeyR');step(40);assert(s.isResting);
const drain=s.fauna.drainEvents;s.fauna.drainEvents=()=>[{kind:'catWarn',a:{def:{}}}];s.faunaEvents();s.fauna.drainEvents=drain;assert(!s.isResting);
tap('KeyR');step(40);assert(s.isResting);tap('KeyI');step(2);assert(!s.isResting&&s.inventory.open);tap('KeyI');step(2);
const atlas=s.assets.prologue[p.characterId];s.assets.prologue[p.characterId]=null;tap('KeyR');step(2);assert(!s.isResting);s.assets.prologue[p.characterId]=atlas;
const orig=s.underCanopy;s.underCanopy=()=>false;tap('KeyR');step(2);assert(!s.isResting);s.underCanopy=orig;
console.log('OK | sombra real, 4 poses, energia/tempo, vulnerabilidade, teclado/toque, aviso fauna, janela, atlas ausente, save retomado em pé',p.characterId);
