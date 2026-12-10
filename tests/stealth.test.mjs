import assert from 'node:assert/strict';
import {Player} from '../js/entities/player.js';
import {CONFIG} from '../js/core/config.js';
import {TouchState} from '../js/ui/touchState.js';
import {SoundField,perceive,animalSenses,HUMAN_SENSES} from '../js/engine/perception.js';
import {CollisionWorld} from '../js/engine/collision.js';
import {Fauna,Animal} from '../js/systems/fauna.js';
import {AgentPhysics} from '../js/engine/agentPhysics.js';
const keys=()=>{const down=new Set(),pressed=new Set();return {down,pressed,press(k){if(!down.has(k))pressed.add(k);down.add(k)},release(k){down.delete(k)},isDown:k=>down.has(k),wasPressed:k=>pressed.has(k),endFrame:()=>pressed.clear()};};
const P=CONFIG.PLAYER;
const test=(n,f)=>{f();console.log('OK | '+n)};
const c=new CollisionWorld(1000,1000);
function frame(p,i,dt=1/60,locked=false){p.update(dt,i,c,locked);i.endFrame();}
test('C alterna três posturas mesmo parado; menus bloqueiam entrada',()=>{
 const p=new Player(100,100),i=keys(),t=new TouchState(i);
 t.tap('KeyC');frame(p,i,1/60,true);assert.equal(p.posture,'stand');
 for(const mode of ['crouch','crawl','stand']){t.tap('KeyC');frame(p,i);assert.equal(p.posture,mode);}
});
test('andar e correr preservados; velocidades furtivas e analógico intenso',()=>{
 const p=new Player(100,100),i=keys(),t=new TouchState(i);
 for(const [mode,shift,speed] of [['stand',false,75],['stand',true,120],['crouch',true,42],['crawl',true,21.75]]){
   p.x=100;p.y=100;p.setPosture(mode);t.setStick(shift?58:40,0,58);
   for(let x=0;x<60;x++)frame(p,i);assert(Math.abs(p.x-100-speed)<.01,mode);assert.equal(p.running,mode==='stand'&&shift);t.releaseStick();
 }
});
test('colisão mantém a pegada; água e golpe cancelam furtividade',()=>{
 const p=new Player(100,100),i=keys(),r=c.add({x:130,y:50,w:5,h:100},'wall');
 p.setPosture('crawl');i.press('KeyD');for(let k=0;k<180;k++)frame(p,i);
 assert(p.x<=122.001);assert.equal(p.footBox.w,P.FOOT_W);assert.equal(p.footBox.h,P.FOOT_H);c.remove(r);
 p.swimming=true;frame(p,i);assert.equal(p.posture,'stand');
 p.swimming=false;p.setPosture('crouch');p.swing={t:0};frame(p,i);assert.equal(p.posture,'stand');
});
test('visão e luz: furtividade não anula contato, parede ou lanterna',()=>{
 const a={species:'garca',x:100,y:100,facing:1},p=new Player(150,100);
 const profile={...animalSenses(a),vision:80};
 assert(perceive(c,a,p,profile));p.setPosture('crouch');assert.equal(perceive(c,a,p,profile),null);
 p.x=120;assert(perceive(c,a,p,profile));p.setPosture('crawl');assert.equal(perceive(c,a,p,profile),null);
 assert(perceive(c,a,p,profile,{lit:true}));p.x=105;assert.equal(perceive(c,a,p,profile).sense,'contact');
});
test('som da mesma distância distingue corrida, andar, agachar e rastejar',()=>{
 const o={x:100,y:100},p=new Player(140,100);
 for(const [kind,heard] of [['run',true],['step',true],['crouch',false],['crawl',false]]){
   const sounds=new SoundField();sounds.moved(p,12,0,kind);
   assert.equal(!!sounds.hear(c,o,HUMAN_SENSES),heard,kind);
 }
});
test('garça permanece perto de jogador rastejando e foge quando ele levanta',()=>{
 const f=Object.create(Fauna.prototype),p=new Player(120,100),a=new Animal({id:1,species:'garca',x:100,y:100},null,null,7);
 Object.assign(f,{physics:new AgentPhysics(c),collision:c,minutes:600,night:false,_player:p,sounds:new SoundField(),pickTarget:()=>({x:300,y:100})});
 a.facing=1;p.setPosture('crawl');f.updateAnimal(a,.02,p.x,p.y);assert.notEqual(a.state,'fly');assert(!(a.fleeT>0));
 p.setPosture('stand');a._playerSenseT=0;f.updateAnimal(a,.02,p.x,p.y);assert.equal(a.state,'fly');
});
test('passo furtivo fraco vira atenção, não fuga imediata',()=>{
 const f=Object.create(Fauna.prototype),p=new Player(125,100),a=new Animal({id:1,species:'garca',x:100,y:100},null,null,7);
 Object.assign(f,{physics:new AgentPhysics(c),collision:c,minutes:600,night:false,_player:p,sounds:new SoundField(),pickTarget:()=>({x:300,y:100})});
 a.facing=-1;p.setPosture('crouch');f.sounds.emit(p,'crouch',p.x,p.y);
 f.updateAnimal(a,.02,p.x,p.y);assert(a._alertT>0);assert.equal(a.state,'idle');assert.equal(a.mind.memory.player.sense,'hearing');assert(!(a.fleeT>0));
});
test('atlas dedicado usa 8 direções, idle verdadeiro e âncora original; tocha usa fallback',()=>{
 const p=new Player(100,100),im={width:240,height:512},sheet={stealth:{crawl:im}};
 const calls=[],ctx={beginPath(){},ellipse(){},fill(){},save(){},translate(){},scale(){},restore(){},drawImage(...args){calls.push(args)}};
 p.setPosture('crawl');p.facing='downLeft';p.draw(ctx,sheet);
 assert.deepEqual(calls.pop(),[im,192,448,48,64,76,37,48,64]);
 p.moving=true;p.animTime=0;p.draw(ctx,sheet);
 assert.deepEqual(calls.pop(),[im,0,448,48,64,76,37,48,64]);
 p.moving=false;p.draw(ctx,sheet,true);assert.equal(calls.pop()[0],sheet);
 sheet.stealth.crawl={width:1,height:1};p.draw(ctx,sheet);assert.equal(calls.pop()[0],sheet);
});
