import assert from 'node:assert/strict';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
import {generateWorld} from '../../js/world/index.js';
import {parseCode} from '../../js/world/seed.js';
import {regionCode} from '../../js/world/regions.js';
import {removeWildlife,renewWildlife} from '../../js/systems/ecology.js';
import {LIFE_PROFILES,GAME_DAY as DAY} from '../../js/systems/populationLife.js';
import {ANIMALS} from '../../js/data/animals.js';
import {Canvas} from 'skia-canvas';
process.env.CODE='V9-E-1808-1997';process.env.W='800';process.env.H='480';
const {G}=await import('./harness.mjs');
const open=(w,save)=>new Session({world:w,assets:G.assets,renderer:G.renderer,input:G.input,save,deferBindings:true});
const json=g=>JSON.parse(JSON.stringify(g.serialize()));
const close=g=>{g.terminal.dispose();g.cmd.dispose();};
const names=Object.keys(LIFE_PROFILES).filter(k=>LIFE_PROFILES[k].reptile),tested=new Set();
const draw=(g,a)=>{
 const cv=new Canvas(180,180),ctx=cv.getContext('2d');
 for(const dir of ['right','left','up','down','upRight','downLeft']){
  Object.assign(a,{walkDir:dir,walkMoving:true,walkDistance:5,anim:a.def.anims.walk?'walk':a.def.anims.swim?'swim':'idle',state:'idle'});
  ctx.clearRect(0,0,180,180);ctx.save();ctx.translate(90-a.x,110-a.y);g.fauna.drawEntity(ctx,a,G.assets);ctx.restore();
  assert(ctx.getImageData(0,0,180,180).data.some((v,i)=>i%4===3&&v>128),a.species+' '+dir);
 }
 a.anim='idle';a.state='idle';
};
for(const r of ['E','NE','N','L','O','NO']){
 const w=r==='E'?G.world:await generateWorld(parseCode(regionCode(G.world.code,r)).code);
 const base=open(w,null),snap=json(base);assert(validateSave(snap).ok);
 for(const k of names.filter(k=>!tested.has(k))){
  const p=LIFE_PROFILES[k],all=base.fauna.animals.filter(v=>v.species===k&&!v.young);
  const candidates=all.filter(v=>all.filter(q=>q!==v&&Math.hypot(q.x-v.x,q.y-v.y)<=p.range).length>=2);
  for(const t of candidates.slice(0,18)){
   const g=open(w,snap),target=g.fauna.animals.find(q=>q.id===t.id);
   assert(removeWildlife(g,target));g.clock.setMinutes(g.ecologyRenewals.get(t.id));renewWildlife(g,{absent:true});
   let h=g;
   if(p.eggDays){
    const b=g.ecologyBroods?.get(t.id);if(!b||k==='calango'&&b.nestId==null){close(g);continue;}
    const saved=json(g);assert(validateSave(saved).ok,k+' ovo save');
    h=open(w,saved);assert.deepEqual(h.ecologyBroods.get(t.id),b);assert(!h.fauna.animals.some(a=>a.id===t.id));
    if(k==='calango'&&b.nestId!=null){
      const C=open(w,saved),nest=C.fauna.props.find(q=>q.id===b.nestId),before=C.items.ovo_calango||0;
      C.items.pa_madeira=1;C.ensureDur();
      C.digNest(nest);assert(!C.ecologyBroods.has(t.id));assert.equal(C.items.ovo_calango,before+nest.n);assert(C.caught.has(t.id));assert(validateSave(json(C)).ok);console.log('OK ninho de calango real: ovos, cancelamento, save');close(C);
    }
    h.clock.setMinutes(b.hatchAt);renewWildlife(h,{absent:true});close(g);
   }
   let a=h.fauna.animals.find(q=>q.id===t.id);
   if(!a?.young){close(h);continue;}
   assert(h.fauna.traversable(a,a.x,a.y));draw(h,a);
   const save=json(h);assert(validateSave(save).ok,k+' filhote save');
   const R=open(w,save);let b=R.fauna.animals.find(q=>q.id===t.id);
   assert(b.young);assert.deepEqual(b.life,a.life);assert(R.fauna.traversable(b,b.x,b.y));assert.equal(b.sheet,a.sheet);
   assert.equal(R.fauna.animals.filter(q=>q.id===t.id).length,1);
   if(p.larvaDays){
    assert(b.life.stage==='larva'&&b.sheet==='girino');assert.equal(R.actionFor(b).kind,'catchInfo');
    const before=R.items.carne_sapo||0;R.catchAnimal(b,{item:'carne_sapo'});assert.equal(R.items.carne_sapo||0,before);assert(!R.caught.has(b.id));
    R.clock.setMinutes(b.life.bornAt+p.larvaDays*DAY);renewWildlife(R,{absent:true});assert.equal(b.life.stage,'juvenile');assert(R.fauna.traversable(b,b.x,b.y));draw(R,b);
   }
   R.clock.setMinutes(b.life.matureAt);renewWildlife(R,{absent:true});
   assert(!b.young&&b.sheet===ANIMALS[k].sheet,k+' adulto');
   assert(validateSave(json(R)).ok);
   close(R);close(h);tested.add(k);console.log('OK sessão',k,w.code,'nascimento, Canvas, save, crescimento');break;
  }
 }
 close(base);if(tested.size===names.length)break;
}
assert.deepEqual([...tested].sort(),names.sort());close(G);
