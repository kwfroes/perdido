import assert from 'node:assert/strict';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
import {generateWorld} from '../../js/world/index.js';
import {parseCode} from '../../js/world/seed.js';
import {regionCode} from '../../js/world/regions.js';
import {removeWildlife,renewWildlife} from '../../js/systems/ecology.js';
import {LIFE_PROFILES,GAME_DAY as DAY} from '../../js/systems/populationLife.js';
import {ANIMALS} from '../../js/data/animals.js';
import {canCaptureCrab} from '../../js/game/crabCapture.js';
import {stockState,stockAvailable} from '../../js/systems/wildStocks.js';
import {TERRAIN as TR,WATER_KIND as WK} from '../../js/world/constants.js';
import {Canvas} from 'skia-canvas';
process.env.CODE='V9-E-1808-1997';process.env.W='800';process.env.H='480';
const {G}=await import('./harness.mjs');
const open=(w,save)=>new Session({world:w,assets:G.assets,renderer:G.renderer,input:G.input,save,deferBindings:true});
const json=g=>JSON.parse(JSON.stringify(g.serialize()));
const close=g=>{g.terminal.dispose();g.cmd.dispose();};
const names=Object.keys(LIFE_PROFILES).filter(k=>LIFE_PROFILES[k].bird||LIFE_PROFILES[k].crustacean||LIFE_PROFILES[k].arthropod),tested=new Set();
function draw(g,a){
 const cv=new Canvas(160,160),ctx=cv.getContext('2d');ctx.translate(80-a.x,100-a.y+(a.lift||0));
 a.sheltered=false;a.alpha=1;a.state=a.species==='escorpiao'?'alert':'idle';a.anim=a.species==='escorpiao'?'alert':'idle';g.fauna.drawEntity(ctx,a,G.assets);
 assert(ctx.getImageData(0,0,160,160).data.some((v,i)=>i%4===3&&v>128),a.species+' render');
}
let seasonal=false,owl=false;
for(const r of ['C','NE','S','O','SO','NO','N','L','SE']){
 const w=r==='C'?G.world:await generateWorld(parseCode(regionCode(G.world.code,r)).code);
 const base=open(w,null),snap=json(base);assert(validateSave(snap).ok);
 if(!seasonal){
   const bird=base.fauna.animals.find(a=>a.species==='pinguim_magalhaes');
   if(bird){
    const g=open(w,snap),a=g.fauna.animals.find(a=>a.id===bird.id);
    g.clock.setMinutes(45*DAY);g.applyCalendar();assert(removeWildlife(g,a));const at=g.ecologyRenewals.get(a.id);assert(at>112*DAY);
    g.clock.setMinutes(80*DAY);renewWildlife(g,{absent:true});assert(g.caught.has(a.id));
    const R=open(w,json(g));R.clock.setMinutes(at);assert.equal(renewWildlife(R,{absent:true}),1);assert(!R.caught.has(a.id));assert.equal(R.fauna.animals.filter(q=>q.id===a.id).length,1);
    close(R);close(g);seasonal=true;console.log('OK pinguim: espera migração anual, save e capacidade');
   }
 }
 for(const k of names.filter(k=>!tested.has(k)||k==='coruja'&&!owl)){
  const p=LIFE_PROFILES[k],all=base.fauna.animals.filter(v=>v.species===k&&!v.young);
  const candidates=all.filter(v=>all.filter(q=>q!==v&&Math.hypot(q.x-v.x,q.y-v.y)<=p.range).length>=2);
  for(const t of candidates.slice(0,32)){
   const g=open(w,snap),target=g.fauna.animals.find(q=>q.id===t.id);
   assert(removeWildlife(g,target));g.clock.setMinutes(g.ecologyRenewals.get(t.id));renewWildlife(g,{absent:true});
   const b=g.ecologyBroods?.get(t.id);if(p.eggDays&&(!b||k==='coruja'&&b.nestId==null)||!p.eggDays&&!g.fauna.animals.some(a=>a.id===t.id&&a.young)){close(g);continue;}
   const saved=json(g);assert(validateSave(saved).ok,k+' save');const h=open(w,saved);
   if(p.eggDays){assert.deepEqual(h.ecologyBroods.get(t.id),b);assert(!h.fauna.animals.some(a=>a.id===t.id));}
   if(k==='coruja'){
    const C=open(w,saved),nest=C.fauna.props.find(q=>q.id===b.nestId),before=C.items.ovo_coruja||0;
    for(let j=0;j<nest.n;j++)C.takeOwlEgg(nest);
    assert.equal(C.items.ovo_coruja,before+nest.n);assert(!C.ecologyBroods.has(t.id));assert(C.caught.has(t.id));assert(validateSave(json(C)).ok);close(C);owl=true;
   }
   if(b){h.clock.setMinutes(b.hatchAt);h.applyCalendar();h.tideStep?.();renewWildlife(h,{absent:true});}
   const a=h.fauna.animals.find(q=>q.id===t.id);
   if(!a?.young){close(h);close(g);continue;}
   assert(h.fauna.traversable(a,a.x,a.y));assert.equal(a.renderScale,.68);assert.equal(a.sheet,target.sheet);draw(h,a);
   if(p.crustacean){assert.equal(a.homeX,target.homeX);assert.equal(a.homeY,target.homeY);assert(!canCaptureCrab(h,a));}
   const sv=json(h);assert(validateSave(sv).ok);const R=open(w,sv),j=R.fauna.animals.find(q=>q.id===t.id);
   assert.deepEqual(j.life,a.life);assert.equal(j.renderScale,.68);
   R.clock.setMinutes(j.life.matureAt);renewWildlife(R,{absent:true});assert(!j.young&&j.sheet===ANIMALS[k].sheet,k+' maturação');
   assert.equal(R.fauna.animals.filter(q=>q.id===t.id).length,1);assert(validateSave(json(R)).ok);
   close(R);close(h);close(g);tested.add(k);console.log('OK sessão',k,w.code,p.eggDays?'incubação, render, save, maturação':'nascimento vivíparo, render, save, maturação');break;
  }
 }
 close(base);if(tested.size===names.length&&seasonal&&owl)break;
}
assert.deepEqual([...tested].sort(),names.sort());assert(seasonal&&owl);
// Estoque real: uma região de pesca, pesca tradicional e guarda em delta.
const w=G.world,idx=w.terrain.findIndex((t,i)=>t===TR.WATER&&i>w.W&&w.waterKind[i]===WK.LAKE);
assert(idx>=0);const spot={x:idx%w.W*32+16,y:Math.floor(idx/w.W)*32+16,kind:WK.LAKE};
G.items.vara=1;G.items.anzol_ferro=10;G.items.minhoca=20;G.ensureDur();
G.startFishing({spot});assert(G.fishing);G.fishInput(true,{wasPressed:()=>false});assert.equal(stockState(G,'fish',spot).available,6);
for(let i=0;i<6;i++){G.startFishing({spot});assert(G.fishing);G.fishing.t=G.fishing.bite;G.fishInput(true,{wasPressed:()=>false});}
assert(!stockAvailable(G,'fish',spot));const bait=G.items.minhoca;G.startFishing({spot});assert(!G.fishing);assert.equal(G.items.minhoca,bait);
const s=json(G);assert(validateSave(s).ok);const R=open(w,s);assert.equal(stockState(R,'fish',spot).available,0);
R.clock.setMinutes(R.clock.minutes+720);assert(stockAvailable(R,'fish',spot));R.items.arpao=1;R.ensureDur();
Object.assign(R.player,{x:spot.x,y:spot.y});const sh={...spot};R.shadows=[sh];R.rng=()=>0;
const before=R.items.file_peixe||0;R.pseudoAct({pseudo:'harpoon',ref:sh});assert(R.items.file_peixe>before);
const after=R.items.file_peixe;R.pseudoAct({pseudo:'harpoon',ref:sh});assert.equal(R.items.file_peixe,after);
const soil=w.terrain.findIndex((t,i)=>i>w.W&&[TR.GRASS,TR.DIRT].includes(t));
const worm={x:soil%w.W*32+16,y:Math.floor(soil/w.W)*32+16};Object.assign(R.player,worm);
for(let i=0;i<3;i++){const q={...worm};R.worms=[q];R.pseudoAct({pseudo:'worm',ref:q});}
assert(!stockAvailable(R,'worm',worm));const worms=R.items.minhoca;R.worms=[worm];R.pseudoAct({pseudo:'worm',ref:worm});assert.equal(R.items.minhoca,worms);
R.clock.setMinutes(R.clock.minutes+DAY);assert(stockAvailable(R,'worm',worm));assert(validateSave(json(R)).ok);
close(R);close(G);console.log('OK | pesca real, esgotamento e save, arpão sem duplicação, recuperação de minhocas');
