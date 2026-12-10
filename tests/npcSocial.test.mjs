import assert from 'node:assert/strict';
import { CollisionWorld } from '../js/engine/collision.js';
import { AgentPhysics } from '../js/engine/agentPhysics.js';
import { makeMind } from '../js/systems/agentMind.js';
import { SOCIAL, stepSocial, socialOf, relation, restoreSocial, talkWithPlayer } from '../js/systems/npcSocial.js';
import { agentsToJSON, restoreAgents } from '../js/save/agentState.js';

const village={isle:1}, collision=new CollisionWorld(500,500), physics=new AgentPhysics(collision);
function npc(id,x,y,home=0,v=village){
  const n={id,name:id,village:v,home,seed:x,x,y,seen:true,hidden:false,moving:false,_socialReady:true,mind:makeMind(x)};
  n.mind.needs.social=80;physics.set(n,16,10,'npc');return n;
}
const a=npc('1:1',100,100), b=npc('1:2',130,100), c=npc('1:3',100,137,1);
const other=npc('2:1',100,70,0,{isle:2});
const G=[a,b,c,other];
let pairs=stepSocial(G,physics,0,100);
assert.equal(pairs.length,1);assert.equal(a._socialPartner,b);assert.equal(b._socialPartner,a);assert.equal(c._socialPartner,null);
assert.deepEqual(a.face,[30,0]);assert.deepEqual(b.face,[-30,0]);assert.equal(a.mind.needs.social,80);
pairs=stepSocial(G,physics,1,102,pairs);
assert.equal(pairs.length,1);assert(!relation(a,b));
const wall=collision.add({x:114,y:80,w:3,h:38},'wall');c._socialReady=false;
pairs=stepSocial(G,physics,1,104,pairs);assert.equal(pairs.length,0);assert(!relation(a,b));assert.equal(a.mind.needs.social,80);
collision.remove(wall);
pairs=stepSocial(G,physics,0,105,pairs);assert.equal(pairs.length,1);
b._socialReady=false; // necessidade urgente ou ação que interrompe conversa
pairs=stepSocial(G,physics,4,113,pairs);assert.equal(pairs.length,0);assert(!relation(a,b));
b._socialReady=true;
pairs=stepSocial(G,physics,0,114,pairs);
pairs=stepSocial(G,physics,SOCIAL.duration,122,pairs);
assert.equal(pairs.length,0);assert.equal(relation(a,b).count,1);assert.deepEqual(relation(a,b),relation(b,a));
assert.equal(a.mind.needs.social,68);assert.equal(b.mind.needs.social,68);
assert.equal(stepSocial(G,physics,0,123,pairs).length,0);
assert.equal(stepSocial(G,physics,0,182,pairs).length,1);
console.log('OK | pares exclusivos, visibilidade, interrupção, conclusão, intervalo e afinidade');
let out=talkWithPlayer(a,200);assert(!out.known&&out.fresh);
out=talkWithPlayer(a,201);assert(out.known&&!out.fresh);assert.equal(a.mind.needs.social,53);
out=talkWithPlayer(a,260);assert(out.fresh);assert.equal(out.count,2);assert.equal(a.mind.needs.social,38);
console.log('OK | reconhecimento do jogador sem farmar sociabilidade');
const game={fingerprint:'test',world:{W:30,H:30,T:32},npcs:G,villages:[village],fauna:{animals:[]},clock:{minutes:300},npcTerrain:()=>true};
const saved=JSON.parse(JSON.stringify(agentsToJSON(game)));
for(const n of G)delete n.social;
restoreAgents(game,saved);assert.equal(relation(a,b).count,1);assert.equal(socialOf(a).player.count,2);
assert(!JSON.stringify(saved).includes('_socialPartner'));
const bad=restoreSocial({relations:{[b.id]:{count:3,last:301,affinity:70},[a.id]:{count:2,last:100,affinity:90},[other.id]:{count:4,last:100,affinity:70}},player:{count:5,last:999}},a,G,300);
assert.deepEqual(bad.relations,{});assert.equal(bad.player.count,0);
delete saved.npcs[0].social;restoreAgents(game,saved);assert.deepEqual(socialOf(a).relations,{});
console.log('OK | persistência por ID, validação de dados e save anterior');
