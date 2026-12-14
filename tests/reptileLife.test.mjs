import assert from 'node:assert/strict';
import {Animal,Fauna} from '../js/systems/fauna.js';
import {removeWildlife,renewWildlife,renewalSnapshot,restoreRenewals,cancelBroodAt} from '../js/systems/ecology.js';
import {GAME_DAY as DAY,LIFE_PROFILES,applyLife,validLife,validBrood} from '../js/systems/populationLife.js';
import {TERRAIN as TR,BIOME as BI,WATER_KIND as WK} from '../js/world/constants.js';
import {ANIMALS} from '../js/data/animals.js';
const keys=Object.keys(LIFE_PROFILES).filter(k=>LIFE_PROFILES[k].reptile);
function setup(species){
 const W=400,N=W*W,p=LIFE_PROFILES[species],bi=['calango','cascavel'].includes(species)?BI.CAATINGA:BI.MEADOW;
 const world={W,H:W,T:32,version:9,code:'V9-E-1808-1997',terrain:new Uint8Array(N).fill(TR.GRASS),biome:new Uint8Array(N).fill(bi),waterKind:new Uint8Array(N),objects:[]};
 const slots=Array.from({length:6},(_,id)=>({id,species,x:((id<3?30:200)+id%3*2)*32+16,y:30*32+22}));
 if(species==='cururu')for(let x=20;x<220;x++){const i=32*W+x;world.terrain[i]=TR.WATER;world.waterKind[i]=WK.LAKE;}
 const fields={dOpen:new Uint8Array(N),dFresh:new Uint8Array(N),dWater:new Uint8Array(N),dLand:new Uint8Array(N)};
 const fauna={world,fields,spawnById:new Map(slots.map(s=>[s.id,s])),animals:slots.map(s=>new Animal(s,world,fields,s.id+10)),traversable:()=>true,collision:{query:()=>[]},inRange:()=>true,props:[]};
 if(p.nestKind)fauna.props.push({id:1,kind:p.nestKind,x:slots[0].x+32,y:slots[0].y+(species==='cururu'?64:0)});
 return {world,fauna,caught:new Set(),clock:{minutes:100},fingerprint:'reptiles',delta:{harvest:new Map()}};
}
const kill=(g,id)=>assert(removeWildlife(g,g.fauna.animals.find(a=>a.id===id)));
const due=(g,id)=>{g.clock.minutes=g.ecologyRenewals.get(id);return renewWildlife(g,{absent:true});};
for(const k of keys){
 const p=LIFE_PROFILES[k],g=setup(k);kill(g,0);
 if(p.eggDays){
  assert.equal(due(g,0),0,k);const b=g.ecologyBroods.get(0);assert(validBrood(b),k+' incubação');assert.equal(g.fauna.animals.length,5);
  const snap=renewalSnapshot(g);restoreRenewals(g,JSON.parse(JSON.stringify(snap)));assert.deepEqual(renewalSnapshot(g),snap);
  assert.equal(due(g,0),1,k+' eclosão');
 }else assert.equal(due(g,0),1,k+' vivíparo');
 const a=g.fauna.animals.find(a=>a.id===0);assert(a.young&&validLife(k,a.life));assert.equal(g.fauna.animals.length,6);
 if(p.larvaDays){
  assert.equal(a.life.stage,'larva');assert.equal(a.sheet,'girino');assert.equal(a.def.behavior,'swimmer');
  g.clock.minutes=a.life.bornAt+p.larvaDays*DAY;renewWildlife(g,{absent:true});assert.equal(a.life.stage,'juvenile');assert.equal(a.sheet,'cururu');
  assert.equal(g.world.terrain[Math.floor((a.y-1)/32)*400+Math.floor(a.x/32)],TR.GRASS);
 }
 assert.equal(a.sheet,p.nativeYoung?'jabuti_f':ANIMALS[k].sheet);
 assert.equal(a.def.foot[0]<=ANIMALS[k].foot[0],true);
 g.clock.minutes=a.life.matureAt;renewWildlife(g,{absent:true});assert.equal(a.life.stage,'adult');assert(!a.young);assert.equal(a.sheet,ANIMALS[k].sheet);
 const m=setup(k);for(const id of [0,1,2])kill(m,id);
 for(const id of [1,2])m.ecologyRenewals.set(id,m.ecologyRenewals.get(0)+DAY*100);
 const n=m.fauna.animals.length;assert.equal(due(m,0),1,k+' migração');assert.equal(m.fauna.animals.length,n);assert.equal(m.fauna.animals.find(a=>a.id===0).life.origin,'migration');
 const e=setup(k);for(let id=0;id<6;id++)kill(e,id);assert.equal(due(e,0),0);assert(!e.ecologyBroods?.size);
 console.log('OK',k,'ciclo, capacidade, migração e extinção');
}
const c=setup('calango');kill(c,0);due(c,0);const b=c.ecologyBroods.get(0);assert.equal(b.nestId,1);
cancelBroodAt(c,c.fauna.props[0]);assert(!c.ecologyBroods.has(0));assert(c.ecologyRenewals.get(0)>c.clock.minutes);
c.fauna.props[0].dug=true;assert.equal(due(c,0),0);assert(!c.ecologyBroods.size);
const dry=setup('cururu');kill(dry,0);dry.ecologyRenewals.set(0,60*DAY);due(dry,0);assert(!dry.ecologyBroods?.size);
const br=setup('cururu');kill(br,0);br.world.brackish=new Uint8Array(160000).fill(1);due(br,0);assert(!br.ecologyBroods?.size);
const j=setup('jabuti'),a=j.fauna.animals[0];assert(applyLife(a,{origin:'initial',stage:'juvenile',bornAt:0,matureAt:LIFE_PROFILES.jabuti.maturityDays*DAY}));j.clock.minutes=a.life.matureAt;renewWildlife(j,{absent:true});assert(!a.young);
console.log('OK | ninho coletado, seca, água salobra e filhote inicial.');
const delayed=setup('cururu');kill(delayed,0);
delayed.camera={x:0,y:0};delayed.renderer={width:100,height:100};delayed.clock.minutes=delayed.ecologyRenewals.get(0);
assert.equal(renewWildlife(delayed),0);assert(!delayed.ecologyBroods?.size);
renewWildlife(delayed,{absent:true});const savedBrood=renewalSnapshot(delayed);assert(savedBrood.broods.length===1);
const tampered=structuredClone(savedBrood);tampered.broods[0][1].parentId=0;restoreRenewals(delayed,tampered);assert.equal(delayed.ecologyBroods.size,0);
restoreRenewals(delayed,savedBrood);delayed.clock.minutes=savedBrood.broods[0][1].hatchAt+20*DAY;
assert.equal(renewWildlife(delayed),0);assert(!delayed.fauna.animals.find(a=>a.id===0));
assert.equal(renewWildlife(delayed,{absent:true}),1);assert.equal(delayed.fauna.animals.find(a=>a.id===0).life.stage,'adult');
assert.equal(delayed.fauna.animals.length,6);
console.log('OK | ausência longa, área visível, rejeição de postura inválida e maturação sem duplicação.');
