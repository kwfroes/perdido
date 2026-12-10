import assert from 'node:assert/strict';
import { DEFENSIVE_BEES as B,colonySpecs,makeColony,stepColony,provokeColony,protection,smoked,initDefensiveBees,updateDefensiveBees,defensiveHoneyAction,collectDefensiveHoney,defensiveBeesToJSON } from '../js/game/defensiveBees.js';
import { CollisionWorld } from '../js/engine/collision.js';
import { WorldDelta,worldFingerprint } from '../js/save/worldState.js';
import { ObjectIndex } from '../js/engine/objectIndex.js';
import { SoundField } from '../js/engine/perception.js';
import { Animal,Fauna } from '../js/systems/fauna.js';
import { AgentPhysics } from '../js/engine/agentPhysics.js';
import { BIOME,TERRAIN } from '../js/world/constants.js';
const test=(name,fn)=>{fn();console.log('OK | '+name)};
const hive={x:200,y:200,id:'hive_defensive:200:200',type:'hive_defensive'};
const env=(p={x:235,y:200},extra={})=>({player:p,visible:true,canSting:true,...extra});
const advance=(s,n,e,dt=.05)=>{const out=[];for(let i=0;i<n;i++)out.push(...stepColony(s,dt,e));return out;};

test('colônias determinísticas, sem alterar impressão digital, start ou objetos originais',()=>{
  const W=200,H=200,w={W,H,T:32,terrain:new Uint8Array(W*H),biome:new Uint8Array(W*H).fill(BIOME.FOREST),start:{x:100,y:100},objects:[{type:'hive_busy',x:400,y:400}],reserved:new Uint8Array(W*H),islet:new Uint8Array(W*H)};
  const fingerprint=worldFingerprint(w),a=colonySpecs(w,fingerprint);
  assert.equal(a.length,4);assert.deepEqual(a,colonySpecs(w,fingerprint));assert.equal(worldFingerprint(w),fingerprint);assert.equal(w.objects.length,1);
  for(const h of a){assert(Math.hypot(h.x-w.start.x,h.y-w.start.y)>=B.SPAWN_CLEAR);assert(a.every(o=>o===h||Math.hypot(h.x-o.x,h.y-o.y)>=B.SPACING));assert.equal(w.terrain[Math.floor(h.y/32)*W+Math.floor(h.x/32)],TERRAIN.GRASS);}
});
test('aviso cancela ao sair; furtividade muda raio, corrida e ruído alertam',()=>{
  const s=makeColony(hive),p={x:245,y:200,posture:'crawl'};
  assert.deepEqual(stepColony(s,.05,env(p)),[]);assert.equal(s.state,'idle');
  p.posture='stand';assert(stepColony(s,.05,env(p)).includes('warn'));assert.equal(s.state,'warning');
  p.x=270;stepColony(s,.05,env(p));assert.equal(s.state,'idle');
  p.running=true;assert(stepColony(s,.05,env(p)).includes('warn'));assert.equal(s.state,'warning');
  assert(advance(s,22,env(p)).includes('defend'));assert.equal(s.state,'defend');
  const t=makeColony(hive);assert(stepColony(t,.05,env({x:290,y:200},{visible:false,heard:true})).includes('warn'));
});
test('ataque limitado, dano em intervalos, retorno gradual e recuperação',()=>{
  const s=makeColony(hive);provokeColony(s);const p={x:250,y:200};
  let count=0;for(let i=0;i<60;i++){const e=stepColony(s,.05,env(p));if(e.includes('sting'))count++;}
  assert(count>=2&&count<=3);assert.equal(s.state,'defend');
  const timer=s.timer;provokeColony(s);assert.equal(s.timer,timer);
  p.x=500;const x=s.x;assert(!stepColony(s,.05,env(p)).includes('sting'));assert.equal(s.state,'return');assert.equal(s.x,x);
  advance(s,100,env(p));assert(['idle','cooldown'].includes(s.state));assert.equal(s.x,hive.x);
  advance(s,100,env(p));assert.equal(s.state,'idle');
});
test('fumaça, água, noite, chuva, parede e tempo máximo impedem ferroadas',()=>{
  for(const extra of [{safe:true},{smoke:true},{storm:true}]){
    const s=makeColony(hive);provokeColony(s);assert(!advance(s,80,env(undefined,extra)).includes('sting'));assert.notEqual(s.state,'defend');
  }
  const n=makeColony(hive);assert(!advance(n,50,env(undefined,{night:true})).includes('warn'));
  const s=makeColony(hive);provokeColony(s);assert(!advance(s,60,env(undefined,{canSting:false})).includes('sting'));
  const t=makeColony(hive);provokeColony(t);advance(t,145,env());assert.notEqual(t.state,'defend');
});
function fixture(){
  const collision=new CollisionWorld(1000,1000),sounds=new SoundField(),p={x:200,y:225,posture:'stand'};
  const g={player:p,vitals:{hp:100,dead:false},collision,sounds,items:{},equip:{},weather:{now:{rain:0},raining:false},fires:{list:[],heavyRain:w=>w.rain>.75},boat:{sailing:false},clock:{info:{day:2},isNight:false},delta:new WorldDelta(),objects:[],index:new ObjectIndex([]),makeObject(spec){return {...spec,sortY:spec.y,bounds:{x:spec.x-14,y:spec.y-34,w:28,h:34},collider:{x:spec.x-7,y:spec.y-8,w:14,h:8}}},toast(){},give(k,n){this.items[k]=(this.items[k]||0)+n;},extra:()=>0,gain(){}};
  initDefensiveBees(g,[hive]);return g;
}
test('mel silvestre distinto; coleta arriscada provoca colônia; save impede duplicação',()=>{
  const g=fixture(),s=g.defensiveBees.get(hive.id);assert(s);
  assert.equal(defensiveHoneyAction(g,s.hive).kind,'defensiveHoney');
  collectDefensiveHoney(g,s.hive);assert.equal(s.state,'defend');assert.equal(g.items.mel_silvestre,2);assert(!g.items.mel);
  collectDefensiveHoney(g,s.hive);assert.equal(g.items.mel_silvestre,2);
  const data=g.delta.toJSON(),h=fixture();h.delta=new WorldDelta(data);
  assert.equal(defensiveHoneyAction(h,hive).kind,'leafInfo');
  h.clock.info.day+=B.HONEY_DAYS;assert.equal(defensiveHoneyAction(h,hive).kind,'defensiveHoney');
});
test('fogueira externa protege coleta, interior não; equipamento só vestido reduz dano',()=>{
  const g=fixture(),s=g.defensiveBees.get(hive.id);g.fires.list=[{x:245,y:200,lit:true,fuel:100,kind:'fogueira',scene:'casa'}];
  assert(!smoked(g,200,200));g.fires.list[0].scene=null;assert(smoked(g,200,200));
  collectDefensiveHoney(g,s.hive);assert.equal(s.state,'idle');assert.equal(g.items.mel_silvestre,2);
  g.items.capa_folhas=1;assert.equal(protection(g),1);g.equip.body='capa_folhas';assert.equal(protection(g),.7);
  g.equip.head='capacete_caveira';assert.equal(protection(g),.7);g.items.capacete_caveira=1;assert.equal(protection(g),.63);
});
test('sessão: perda de vida, sem acúmulo por colônia, fumaça encerra perseguição',()=>{
  const g=fixture(),s=g.defensiveBees.get(hive.id);
  provokeColony(s);for(let i=0;i<20;i++){g.sounds.advance(.05);updateDefensiveBees(g,.05);}
  assert.equal(g.vitals.hp,93);assert.notEqual(g.vitals.cause,'abelhas');
  assert(g.sounds.events.some(e=>e.kind==='bee_alarm'));
  const hp=g.vitals.hp;g.fires.list=[{x:245,y:200,lit:true,fuel:100,kind:'fogueira'}];updateDefensiveBees(g,.05);assert.equal(s.state,'return');
  for(let i=0;i<60;i++)updateDefensiveBees(g,.05);assert.equal(g.vitals.hp,hp);
});
test('fauna percebe alarme de enxame sem confundir com jogador',()=>{
  const g=fixture(),a=new Animal({id:1,species:'garca',x:238,y:200},null,null,5);
  const f=Object.assign(Object.create(Fauna.prototype),{collision:g.collision,physics:new AgentPhysics(g.collision),minutes:600,night:false,sounds:g.sounds,pickTarget:()=>({x:480,y:200})});
  g.sounds.emit(hive,'bee_alarm',200,200,125);f.updateAnimal(a,.05,800,800);
  assert.equal(a.state,'fly');assert(a.mind.memory.threat);assert(!a.mind.memory.player);assert(!g.sounds.events.some(e=>e.kind==='bird_alarm'));
});

test('sem contato, enxame segue posição lembrada e desiste; estado ativo pode ser salvo',()=>{
  const s=makeColony(hive);provokeColony(s,{x:250,y:200});
  const p={x:250,y:200};advance(s,5,env(p));
  p.y=260;
  advance(s,10,env(p,{visible:false,trackVisible:false,canSting:false}));
  assert.equal(s.y,200);assert(s.state==='defend');
  advance(s,20,env(p,{visible:false,trackVisible:false,canSting:false}));assert.equal(s.state,'return');
  const g=fixture(),c=g.defensiveBees.get(hive.id);g.fingerprint='test';provokeColony(c,g.player);
  updateDefensiveBees(g,.2);const saved={fingerprint:'test',beeColonies:defensiveBeesToJSON(g)};
  const h=fixture();h.fingerprint='test';h.collision=new CollisionWorld(1000,1000);h.index=new ObjectIndex([]);h.objects=[];
  initDefensiveBees(h,[hive],saved);const d=h.defensiveBees.get(hive.id);
  assert.equal(d.state,c.state);assert.equal(d.timer,c.timer);assert.equal(d.x,c.x);assert.equal(d.y,c.y);
});

test('ferroada letal identifica causa',()=>{
  const g=fixture(),s=g.defensiveBees.get(hive.id);g.vitals.hp=5;
  provokeColony(s,g.player);for(let i=0;i<20;i++)updateDefensiveBees(g,.05);
  assert.equal(g.vitals.hp,0);assert.equal(g.vitals.cause,'abelhas');
});

test('dois enxames no mesmo quadro não acumulam ferroadas',()=>{
  const g=fixture(),a=g.defensiveBees.get(hive.id);
  const b=makeColony({id:'other',x:215,y:200});g.defensiveBees.set('other',b);
  provokeColony(a,g.player);provokeColony(b,g.player);
  for(let i=0;i<20;i++)updateDefensiveBees(g,.05);
  assert.equal(g.vitals.hp,93);
});
