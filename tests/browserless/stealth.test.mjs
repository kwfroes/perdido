import assert from 'node:assert/strict';
import {TouchState} from '../../js/ui/touchState.js';
process.env.CODE='V3-E-FE1';
const {G,step,tap}=await import('./harness.mjs');
const P=G.player,T=new TouchState(G.input);
step(3);
P.setCharacter('female');
const atlas=G.assets.characters.female.stealth;
assert.equal(atlas.crouch.width,240);assert.equal(atlas.crouch.height,512);
assert.equal(atlas.crawl.width,240);assert.equal(atlas.crawl.height,512);
assert.equal(P.posture,'stand');
tap('KeyC');step(2);assert.equal(P.posture,'crouch');assert(P.lastFrame.stealth);
T.tap('KeyC');step(2);assert.equal(P.posture,'crawl');assert(P.lastFrame.stealth);
T.setStick(58,0,58);step(15);assert(!P.running);T.releaseStick();
T.tap('KeyC');step(2);assert.equal(P.posture,'stand');
G.inventory.open=true;T.tap('KeyC');step(2);assert.equal(P.posture,'stand');G.inventory.open=false;
const old=G.waterDepthAt;G.waterDepthAt=()=>1;P.setPosture('crawl');step(2);assert.equal(P.posture,'stand');G.waterDepthAt=old;
// A folha é selecionada para todas as direções, inclusive parado.
G.waterDepthAt=old;P.setPosture('crouch');
for(const [i,dir] of ['down','up','right','left','upRight','upLeft','downRight','downLeft'].entries()){
  P.facing=dir;step(1);assert.equal(P.lastFrame.row,i);assert.equal(P.lastFrame.col,4);assert(P.lastFrame.stealth);
}
for(const id of ['male','explorer_f','explorer_m']){
P.setCharacter(id);
for(const posture of ['crouch','crawl']){
  const sheet=G.assets.characters[id].stealth[posture];assert.equal(sheet.width,240);assert.equal(sheet.height,512);P.setPosture(posture);
  for(const [i,dir] of ['down','up','right','left','upRight','upLeft','downRight','downLeft'].entries()){P.facing=dir;step(1);assert.equal(P.lastFrame.row,i);assert(P.lastFrame.stealth);}
}
}
P.setCharacter('explorer_m');P.setPosture('crouch');step(1);assert(P.lastFrame.stealth);
P.setCharacter('female');P.setPosture('stand');
console.log('OK | sessão real: C, toque virtual, renderização, modo bloqueado e água');
