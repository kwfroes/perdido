// Integração real do gerador, vilas, NPCs e fauna, sem bibliotecas de Canvas.
import assert from 'node:assert/strict';
import { generateWorld } from '../js/world/index.js';
import { NpcMixin } from '../js/game/npcs.js';
import { VillagesMixin } from '../js/game/villages.js';
import { WorldObject } from '../js/entities/worldObject.js';
import { OBJECT_DEFS } from '../js/data/objects.js';
import { CollisionWorld } from '../js/engine/collision.js';
import { AgentPhysics, overlaps } from '../js/engine/agentPhysics.js';
import { SoundField } from '../js/engine/perception.js';
import { AgentNavigation } from '../js/engine/agentNavigation.js';
import { ObjectIndex } from '../js/engine/objectIndex.js';
import { Fauna, Animal } from '../js/systems/fauna.js';
import { CONFIG } from '../js/core/config.js';
import { GameClock } from '../js/core/clock.js';
const W=await generateWorld({version:3,size:'E',seed:'FE1'});
const G={world:W,time:0,clock:new GameClock(600),...Object.fromEntries([NpcMixin,VillagesMixin].flatMap(C=>Object.getOwnPropertyNames(C.prototype).filter(k=>k!=='constructor').map(k=>[k,C.prototype[k]]))),collision:new CollisionWorld(W.W*32,W.H*32)};
G.agentPhysics=new AgentPhysics(G.collision);G.agentNav=new AgentNavigation(G.agentPhysics);G.sounds=new SoundField();
G.objects=[];G.index=new ObjectIndex([]);
G.addObject=function(o,id){const [width,height]=OBJECT_DEFS[o.type].sprite;const obj=new WorldObject(o.type,o.x,o.y,{width,height},o.flip);obj.id=id;this.objects.push(obj);this.index.add(obj);if(obj.collider)obj._crect=this.collision.add(obj.collider,obj);return obj;};
G.removeObject=function(o){this.index.remove(o);this.collision.remove(o._crect);this.objects.splice(this.objects.indexOf(o),1);};
for(const o of W.objects)G.addObject(o);
G.initVillages(null);G.initNpcs();
const fa=new Fauna(W,G.collision), v=G.villages[0];G.player={x:v.x,y:v.y+80};fa.sounds=G.sounds;
const {FOOT_W:fw,FOOT_H:fh}=CONFIG.PLAYER;
let conflicts=0,staticConflicts=0,total=0,max=0,npcsMoved=0;const started=performance.now();
for(let i=0;i<1800;i++){
  const dt=1/60;G.time+=dt;G.clock.advance(dt);G.sounds.advance(dt);
  const p=G.agentPhysics;p.clear();p.set(G.player,fw,fh,'player');
  G.npcPrepare(dt);
  fa.hour=G.clock.hour;fa.night=G.clock.isNight;fa.minutes=G.clock.minutes;fa.resourceIndex=G.index;
  fa.prepareBodies(p,G.agentNav,v.x-320,v.y-240,640,480);
  const before=G.npcs.map(n=>({x:n.x,y:n.y,hidden:n.hidden}));
  G.agentNav.beginFrame();G.npcStep(dt);fa.update(dt,G.player,v.x-320,v.y-240,640,480);G.agentNav.endFrame();
  npcsMoved+=G.npcs.filter((n,j)=>!n.hidden&&!before[j].hidden&&Math.hypot(n.x-before[j].x,n.y-before[j].y)>0.02).length;
  const list=[...p.bodies.values()];max=Math.max(max,list.length);
  for(let j=0;j<list.length;j++){
    const b=list[j],r=b.rect;total++;
    if(b.kind!=='player'&&[...G.collision.query(r.x,r.y,r.x+r.w,r.y+r.h)].some(q=>overlaps(r,q)))staticConflicts++;
    for(let k=j+1;k<list.length;k++)if(overlaps(r,list[k].rect))conflicts++;
  }
}
console.log({world:W.code,animals:fa.animals.length,npcs:G.npcs.length,frames:1800,total,max,conflicts,staticConflicts,npcsMoved,msPerFrame:((performance.now()-started)/1800).toFixed(2)});
assert.equal(conflicts,0);assert.equal(staticConflicts,0);assert(npcsMoved>100);
const s=new Animal({id:9,species:'cascavel',x:100,y:100},null,null,4);
const f=Object.create(Fauna.prototype);f.collision=new CollisionWorld(300,300);f.events=[];f.collision.add({x:115,y:70,w:10,h:60},'wall');
for(let i=0;i<240;i++)f.updateAmbush(s,1/60,130,100);
assert.equal(f.events.length,0);console.log('OK | Cascavel não ataca através de parede.');
console.log('Integração de agentes aprovada.');
// Estímulo audível próximo de um morador ativo, sem necessidade concorrente.
const listener=G.npcs.find(n=>!n.hidden&&!n._blockedSpawn);
assert(listener);
Object.assign(listener.mind.needs,{hunger:10,thirst:10,fatigue:10,social:10});
listener.mind.goal='routine';listener.mind.hold=0;listener._senseT=0;
G.sounds.emit(G.player,'tool',listener.x+12,listener.y,185,1);
G.agentPhysics.clear();G.npcPrepare(0);G.agentNav.beginFrame();G.npcStep(1/60);G.agentNav.endFrame();
assert.equal(listener.mind.goal,'investigate');assert.equal(listener.mind.memory.sound.sense,'hearing');assert(!('source' in listener.mind.memory.sound));
console.log('OK | morador interrompe agenda para investigar barulho');
G.sounds.clear();
// O mesmo morador deve reconhecer zumbido defensivo como perigo, não
// curiosidade/ruído genérico; memória tem posição e não referência viva.
listener._senseT=0;
G.sounds.emit({species:'bee_colony'},'bee_alarm',listener.x+10,listener.y,125,1);
G.agentPhysics.clear();G.npcPrepare(0);G.agentNav.beginFrame();G.npcStep(1/60);G.agentNav.endFrame();
assert.equal(listener.mind.goal,'safety');assert.equal(listener.mind.memory.threat.kind,'bee_alarm');
assert(!('source' in listener.mind.memory.threat));console.log('OK | morador busca segurança ao ouvir enxame');
G.sounds.clear();
// Chuva deve alterar objetivos reais e conduzir moradores ao abrigo.
G.weather={raining:true}; let sheltered=0;
for(let i=0;i<3600;i++){
  const dt=1/60;G.time+=dt;G.clock.advance(dt);G.sounds.advance(dt);
  G.agentPhysics.clear();G.agentPhysics.set(G.player,fw,fh,'player');G.npcPrepare(dt);
  G.agentNav.beginFrame();G.npcStep(dt);G.agentNav.endFrame();
  if(i%60===0)sheltered=Math.max(sheltered,G.npcs.filter(n=>n.hidden).length);
}
assert(G.npcs.every(n=>n.mind.goal==='shelter'||n.mind.goal==='safety'||n.mind.goal==='eat'||n.mind.goal==='drink'));
assert(sheltered>=Math.ceil(G.npcs.length/2),String(sheltered));console.log('OK | chuva interrompe agenda: moradores abrigados',sheltered,'/',G.npcs.length);
// Em despensa vazia, morador faminto busca uma unidade e só come em casa.
G.weather={raining:false};
for(const n of G.npcs){Object.assign(n.mind.needs,{hunger:0,thirst:0,fatigue:0,social:0});n.mind.goal='routine';n.mind.hold=0;n.mind.plan=null;n.mind.memory={};}
listener.village.pantry.food=0;listener.mind.carry.food=0;listener.mind.needs.hunger=95;listener.mind.blocked={};
const phases=new Set();let collected=false,ate=false;
for(let i=0;i<9000&&!ate;i++){
  const dt=1/60;G.time+=dt;G.clock.advance(dt);G.sounds.advance(dt);
  G.agentPhysics.clear();G.agentPhysics.set(G.player,fw,fh,'player');G.npcPrepare(dt);
  G.agentNav.beginFrame();G.npcStep(dt);G.agentNav.endFrame();
  const m=listener.mind;if(m.plan)phases.add(m.plan.steps[m.plan.index]);
  if(m.carry.food)collected=true;
  if(m.needs.hunger<80){assert(listener.hidden);assert(collected);assert.equal(m.carry.food,0);ate=true;}
}
assert(ate,'não concluiu: '+JSON.stringify({phases:[...phases],mind:listener.mind,state:listener.state,pos:[listener.x,listener.y]}));
for(const phase of ['travel_source','collect','travel_home','consume'])assert(phases.has(phase),phase);
console.log('OK | despensa vazia: busca, coleta, transporte e consumo em casa');
// Uma única unidade não pode comprometer dois planos de volta para casa.
for(const n of G.npcs){Object.assign(n.mind.needs,{hunger:0,thirst:0,fatigue:0,social:0});n.mind.goal='routine';n.mind.hold=0;n.mind.plan=null;n.mind.carry.food=0;n.mind.blocked={};n.mind.memory={};}
const [moderate,critical]=G.npcs.filter(n=>n.village===listener.village);
listener.village.pantry.food=1;
moderate.mind.needs.hunger=80;critical.mind.needs.hunger=99;
G.agentPhysics.clear();G.npcPrepare(0);G.agentNav.beginFrame();G.npcStep(1/60);G.agentNav.endFrame();
assert.equal(critical._pantryReserved,'food');assert.equal(moderate._pantryReserved,null);
assert.equal(critical.mind.plan.steps[0],'travel_home');assert.equal(moderate.mind.plan.steps[0],'travel_source');
assert.equal(listener.village.pantry.food,1);
console.log('OK | estoque disputado: prioridade crítica sem consumo duplicado');
// Dois moradores com necessidade social encontram-se em pontos de lazer reais.
for(const n of G.npcs){Object.assign(n.mind.needs,{hunger:0,thirst:0,fatigue:0,social:0});n.mind.goal='routine';n.mind.hold=0;n.mind.plan=null;n.mind.memory={};n.mind.blocked={};}
for(const n of [moderate,critical]){
  n.mind.needs.social=95;n.mind.traits.sociability=1;n.social=null;n._taskKey=null;
}
let faceToFace=false, completed=false;
for(let i=0;i<7200&&!completed;i++){
  const dt=1/60;G.time+=dt;G.clock.advance(dt);G.sounds.advance(dt);
  G.agentPhysics.clear();G.agentPhysics.set(G.player,fw,fh,'player');G.npcPrepare(dt);
  G.agentNav.beginFrame();G.npcStep(dt);G.agentNav.endFrame();
  if(moderate._socialPartner===critical&&critical._socialPartner===moderate){
    faceToFace=true;assert(!moderate.hidden&&!critical.hidden);assert(Math.hypot(moderate.x-critical.x,moderate.y-critical.y)<48);
  }
  if(moderate.social?.relations[critical.id]?.count){
    assert.equal(critical.social.relations[moderate.id].count,1);completed=true;
  }
}
assert(faceToFace&&completed,'moradores devem formar e concluir encontro real: '+JSON.stringify([moderate,critical].map(n=>({id:n.id,state:n.state,goal:n.mind.goal,x:n.x,y:n.y,hidden:n.hidden,needs:n.mind.needs}))));
console.log('OK | dois moradores navegam até o lazer, conversam e registram afinidade recíproca');
// Região mais populosa da fauna: corpos terrestres + necessidades elevadas.
const bins=new Map();
for(const a of fa.animals){
  const k=Math.floor(a.x/640)+','+Math.floor(a.y/640);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(a);
}
const dense=[...bins.values()].sort((a,b)=>b.length-a.length)[0], center=dense[0];
const camX=center.x-320,camY=center.y-240;
G.player={x:center.x+250,y:center.y+250,running:false,moving:false};
for(const a of dense){a.mind.needs.hunger=80;a.mind.needs.thirst=75;}
let denseConflicts=0,denseMax=0,denseStart=performance.now();
for(let i=0;i<600;i++){
  const dt=1/60;G.clock.advance(dt);G.sounds.advance(dt);const p=G.agentPhysics;p.clear();
  for(const n of G.npcs)p.unreserve(n);
  fa.hour=G.clock.hour;fa.night=G.clock.isNight;fa.minutes=G.clock.minutes;
  fa.prepareBodies(p,G.agentNav,camX,camY,640,480);G.agentNav.beginFrame();fa.update(dt,G.player,camX,camY,640,480);G.agentNav.endFrame();
  const list=[...p.bodies.values()];denseMax=Math.max(denseMax,list.length);
  for(let j=0;j<list.length;j++)for(let k=j+1;k<list.length;k++)if(overlaps(list[j].rect,list[k].rect))denseConflicts++;
}
assert.equal(denseConflicts,0);console.log('OK | fauna densa:',denseMax,'corpos ativos, 600 quadros, zero sobreposição; custo médio',((performance.now()-denseStart)/600).toFixed(2),'ms (Node, sem desenho)');
