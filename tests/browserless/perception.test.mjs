// Smoke test do jogo real com Canvas 2D. Usa o harness opcional já existente.
import assert from 'node:assert/strict';
process.env.CODE='V3-E-FE1';
const {G,step}=await import('./harness.mjs');
assert(G.sounds);assert(G.npcs.length>0);
const v=G.villages[0];
G.player.x=v.x;G.player.y=v.y+80;G.clock.minutes=600;G._npcT=0;step(20);
const n=G.npcs.find(n=>n.seen&&!n.hidden&&!n._blockedSpawn);
assert(n);
Object.assign(n.mind.needs,{hunger:10,thirst:10,fatigue:10,social:10});
n.mind.goal='routine';n.mind.hold=0;n._senseT=0;
G.sounds.emit(G.player,'tool',n.x+10,n.y,185,2);
G.state.debugLevel=2;
step(25);
assert.equal(n.mind.memory.sound?.sense,'hearing');
assert.equal(n.mind.goal,'investigate');
step(60);
console.log('OK | sessão real com Canvas: estímulo, memória, investigação e renderização F3');
