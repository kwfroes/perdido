import assert from 'node:assert/strict';
import {QUADRUPED_POSES,quadrupedPose} from '../js/data/quadrupedSprites.js';
import {readPng} from './lib/png.mjs';
import {fileURLToPath} from 'node:url';
import {CollisionWorld} from '../js/engine/collision.js';
import {AgentPhysics,overlaps} from '../js/engine/agentPhysics.js';
import {AgentNavigation} from '../js/engine/agentNavigation.js';
import {Animal,Fauna} from '../js/systems/fauna.js';
import {TERRAIN as TR,TILE as T} from '../js/world/constants.js';
import {bond,canBond,bonded,commandCompanion,companionStatus,recordTrail} from '../js/systems/companions.js';
import {agentsToJSON,restoreAgents} from '../js/save/agentState.js';
function fixture(species='gato',water=false){
 const W=30,H=24,terrain=new Uint8Array(W*H).fill(TR.SAND),world={W,H,T,terrain};
 const collision=new CollisionWorld(W*T,H*T);
 if(water)for(let y=0;y<H;y++){terrain[y*W+12]=TR.WATER;collision.add({x:12*T,y:y*T,w:T,h:T},'water');}
 const physics=new AgentPhysics(collision),nav=new AgentNavigation(physics);
 const a=new Animal({id:1,species,x:200,y:300},null,null,5),p={x:224,y:300,moving:false,running:false,posture:'stand'};
 a.familiarity={trust:80,day:0,feeds:0,lastFed:null};Object.assign(a.mind.needs,{hunger:0,thirst:0,fatigue:0,social:0});
 const f=Object.assign(Object.create(Fauna.prototype),{world,collision,physics,nav,night:false,hour:10,minutes:600,season:0,animals:[a],props:[],radius:100,companionLand:true});
 const ctx={calm:true,player:p};
 function tick(n=1){
   for(let i=0;i<n;i++){
    const ox=a.x,oy=a.y;f.minutes+=1/30;physics.clear();physics.set(p,16,10,'player');
    f.prepareBodies(physics,nav,p.x-100,p.y-100,200,200);nav.beginFrame();
    f.update(1/60,p,p.x-100,p.y-100,200,200);nav.endFrame(512,6);
    assert(f.traversable(a,a.x,a.y),'animal em água');assert(physics.free(a,a.x,a.y,...a.def.foot,null,true),'sobreposição');assert(Math.hypot(a.x-ox,a.y-oy)<3,'teleporte/deslocamento excessivo');
   }
 }
 return {f,a,p,ctx,tick,world,physics,collision};
}
for(const species of ['gato','cachorro_do_mato']){
 const {f,a,p,ctx,tick}=fixture(species);
 a.familiarity.trust=79;assert(!canBond(f,a,ctx));a.familiarity.trust=80;assert(bond(f,a,ctx));assert(bonded(a));
 const initial={x:a.x,y:a.y};let max=0,min=Infinity,explored=false;
 for(let i=0;i<1100;i++){tick();let d=Math.hypot(a.x-p.x,a.y-p.y);max=Math.max(max,d);min=Math.min(min,d);explored||=a._compState==='explore';}
 assert(explored&&max>55&&max-min>25,JSON.stringify({species,max,min,state:a._compState}));
 // Caminhada e corrida do jogador, sem manter distância fixa ou correr colado.
 p.moving=true;p.running=true;
 for(let i=0;i<170;i++){p.x+=1.8;tick();}
 p.moving=false;p.running=false;tick(600);
 assert(Math.hypot(a.x-p.x,a.y-p.y)<160,JSON.stringify({species,state:a._compState,x:a.x,y:a.y,owner:p.x}));
 assert(commandCompanion(f,a,'wait',p));const anchor={...a.companion.anchor};
 p.x+=180;tick(700);assert(Math.hypot(a.x-anchor.x,a.y-anchor.y)<130);assert.equal(a.companion.mode,'wait');
 assert(commandCompanion(f,a,'call',p));tick(650);assert.equal(a.companion.mode,'follow');assert(Math.hypot(a.x-p.x,a.y-p.y)<160);
 console.log('OK | '+species+' explora, acompanha, espera e retorna por chamado, inclusive fora do horário selvagem');
}
{
 const {f,a,p,ctx,tick,collision}=fixture('gato');assert(bond(f,a,ctx));
 // parede termina em y=390; caminho deve dar a volta, não atravessá-la.
 collision.add({x:310,y:150,w:18,h:240},'wall');p.x=430;p.y=300;
 assert(commandCompanion(f,a,'call',p));tick(1200);
 assert(a.x>328&&Math.hypot(a.x-p.x,a.y-p.y)<150,JSON.stringify({x:a.x,y:a.y,state:a._compState,nav:a._nav?.status}));
 console.log('OK | retorno por navegação ao redor de obstáculo');
}
{
 const {f,a,p,ctx,tick,world}=fixture('cachorro_do_mato',true);assert(bond(f,a,ctx));tick(30);
 p.x=385;p.y=300;f.companionLand=false;tick(80);
 p.x=490;tick(120);assert(a.x<384);assert(!commandCompanion(f,a,'call',p,false));
 f.companionLand=true;tick(350);assert(a.x<384);
 p.x=245;tick(300);assert(Math.hypot(a.x-p.x,a.y-p.y)<150);
 a.companion.name='Caju';assert(commandCompanion(f,a,'wait',p));const save=JSON.parse(JSON.stringify(agentsToJSON({fingerprint:'pet',clock:{minutes:f.minutes},fauna:f,npcs:[],villages:[]})));
 const fresh=fixture('cachorro_do_mato',true);restoreAgents({fingerprint:'pet',clock:{minutes:f.minutes},world,fauna:fresh.f,npcs:[],villages:[]},save);
 assert.deepEqual(fresh.a.companion,a.companion);
 assert(!commandCompanion(f,a,'call',{x:900,y:700}));
 console.log('OK | água/canoa não criam teleporte; retorno quando dono volta à margem, nome/modo/posição persistidos');
}

const spec=QUADRUPED_POSES.cachorro_do_mato,im=readPng(fileURLToPath(new URL('../'+spec.file,import.meta.url)));assert.deepEqual([im.width,im.height],spec.size);
for(let r=0;r<5;r++)for(let c=0;c<3;c++){let n=0;for(let y=r*48;y<(r+1)*48;y++)for(let x=c*52;x<(c+1)*52;x++)if(im.at(x,y)[3])n++;assert(n>30);}
assert.equal(quadrupedPose({state:'rest'}),1);assert.equal(quadrupedPose({state:'drink'}),2);assert.equal(quadrupedPose({anim:'sit'}),0);assert.equal(quadrupedPose({anim:'sit',walkMoving:true}),null);
console.log('OK | 15 poses transparentes, seleção por comportamento e prioridade da marcha');
{
 const {f,a,p,ctx,tick,world,collision}=fixture('cachorro_do_mato');assert(bond(f,a,ctx));
 world.waterKind=new Uint8Array(world.W*world.H);world.terrain[9*world.W+8]=TR.WATER;world.waterKind[9*world.W+8]=2;collision.add({x:8*T,y:9*T,w:T,h:T},'water');
 a.mind.needs.thirst=90;tick(600);assert(a.mind.needs.thirst<65,JSON.stringify({thirst:a.mind.needs.thirst,goal:a.mind.goal,state:a.state,pos:[a.x,a.y]}));
 a.mind.needs.fatigue=95;tick(500);assert(a.mind.needs.fatigue<95);
 console.log('OK | procura água doce por necessidade e descansa por conta própria');
}
