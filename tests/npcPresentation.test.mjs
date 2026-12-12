import assert from 'node:assert/strict';
import {NPC_SPRITES} from '../js/data/npcSprites.js';
import {NpcMixin} from '../js/game/npcs.js';
import {WorldObject} from '../js/entities/worldObject.js';
import {OBJECT_DEFS} from '../js/data/objects.js';
import {CollisionWorld} from '../js/engine/collision.js';
import {AgentPhysics,overlaps} from '../js/engine/agentPhysics.js';
const dir=NpcMixin.prototype.npcDir;
assert.equal(NPC_SPRITES.walk.rows.right,3);
assert.equal(NPC_SPRITES.walk.rows.left,2);
for(const [face,d] of [[[1,0],'right'],[[-1,0],'left'],[[0,-1],'up'],[[0,1],'down']])assert.equal(dir({face}),d);
const n={face:[1,.99],moving:true,_drawDir:'right'};
for(let i=0;i<60;i++){n.face=[1,i%2?.99:1.01];assert.equal(dir(n),'right');}
n.face=[0,-1];assert.equal(dir(n),'up');
for(const type of ['oca_4','oca_n2','oca_n3','oca_n4','casa','casa_n2','casa_n3','casa_n4','palafita_4','palafita_n2','palafita_n3','palafita_n4']){
 const o=new WorldObject(type,250,300,{width:OBJECT_DEFS[type].sprite[0],height:OBJECT_DEFS[type].sprite[1]});
 const c=new CollisionWorld(600,600),p=new AgentPhysics(c);c.add(o.collider,o);
 const a={x:o.collider.x+o.collider.w/2,y:o.collider.y-30};p.set(a,16,10,'npc');
 Object.assign(a,p.move(a,a.x,a.y,16,10,0,100));p.sync(a);
 assert(a.y<=o.collider.y+.01);assert(!overlaps(p.bodies.get(a).rect,o.collider));
 assert(o.renderSortY===o.collider.y+o.collider.h);
}
const maloca=new WorldObject('oca_n4',250,300,{width:264,height:217});
assert(maloca.collider.y<=218&&maloca.renderSortY===271);
console.log('OK | quatro direções, eixo visual estável e 12 bases de casas em colisão por pés; maloca com frente elevada');
