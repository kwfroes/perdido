import assert from 'node:assert/strict';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
import {generateWorld} from '../../js/world/index.js';
import {parseCode} from '../../js/world/seed.js';
import {regionCode} from '../../js/world/regions.js';
import {removeWildlife,renewWildlife} from '../../js/systems/ecology.js';
import {LIFE_PROFILES} from '../../js/systems/populationLife.js';
import {habitatOk} from '../../js/world/fauna.js';
import {ANIMALS} from '../../js/data/animals.js';
import {Canvas} from 'skia-canvas';
process.env.CODE='V9-E-1808-1997';process.env.W='800';process.env.H='480';
const {G}=await import('./harness.mjs');
const root=G.world.code,worlds=[G.world];
for(const r of ['N','NE','L'])worlds.push(await generateWorld(parseCode(regionCode(root,r)).code));
const open=(w,save)=>new Session({world:w,assets:G.assets,renderer:G.renderer,input:G.input,save,deferBindings:true});
const names=Object.keys(LIFE_PROFILES).filter(k=>LIFE_PROFILES[k].mode&&!LIFE_PROFILES[k].reptile&&!LIFE_PROFILES[k].bird&&!LIFE_PROFILES[k].crustacean&&!LIFE_PROFILES[k].arthropod),tested=new Set();
const json=g=>JSON.parse(JSON.stringify(g.serialize()));
for(const w of worlds){
 const base=open(w,null),f=base.fauna;const snap=json(base);assert(validateSave(snap).ok);
 for(const k of names.filter(k=>!tested.has(k))){
  const p=LIFE_PROFILES[k],all=f.animals.filter(v=>v.species===k);
  const a=all.find(v=>{const peers=all.filter(q=>q!==v&&(p.mode==='herd'?q.herd===v.herd:Math.hypot(q.x-v.x,q.y-v.y)<p.range));return peers.length>=2&&(k!=='veado_campeiro'||peers.some(q=>q.sex==='male')&&peers.some(q=>q.sex==='female'));});
  if(!a)continue;
  const g=open(w,snap),target=g.fauna.animals.find(q=>q.id===a.id);
  assert(removeWildlife(g,target));const at=g.ecologyRenewals.get(a.id);g.clock.setMinutes(at);renewWildlife(g,{absent:true});
  const young=g.fauna.animals.find(q=>q.id===a.id);
  if(!young?.young){g.terminal.dispose();g.cmd.dispose();continue;}
  assert.equal(young.life.origin,'birth');assert(young.renderScale<1);assert(young.def.foot[0]<=target.def.foot[0]);
  assert(habitatOk(w,g.fauna.fields,ANIMALS[k],Math.floor(young.x/32),Math.floor((young.y-1)/32)));
  const cv=new Canvas(200,200),ctx=cv.getContext('2d');
  for(const dir of ['right','left','up','down','upRight','downLeft']){
    Object.assign(young,{walkDir:dir,walkMoving:true,walkDistance:5,anim:'walk',state:'walk'});
    if(young.def.habitat.on==='perch'){young.anim='idle';young.state='idle';}
    ctx.clearRect(0,0,200,200);ctx.save();ctx.translate(100-young.x,125-young.y+(young.lift||0));g.fauna.drawEntity(ctx,young,G.assets);ctx.restore();
    assert(ctx.getImageData(0,0,200,200).data.some((v,i)=>i%4===3&&v>128),k+' '+dir);
  }
  young.state='idle';young.anim='idle';const saved=json(g);assert(validateSave(saved).ok);
  const R=open(w,saved),b=R.fauna.animals.find(q=>q.id===a.id);assert(b.young&&b.renderScale===young.renderScale);assert.deepEqual(b.life,young.life);
  if(p.dependent){const n=R.fauna.events.length;R.fauna.playerSafe=false;R.fauna._player={x:b.x+10,y:b.y};R.fauna.updateAnimal(b,.1,b.x+10,b.y);assert.equal(R.fauna.events.length,n,'filhote não ataca');}
  if(k==='veado_campeiro'){const meat=R.items.carne_veado||0,hide=R.items.couro_cru||0;assert(R.hurtAnimal(b,2));assert.equal(R.items.carne_veado,meat+1);assert.equal(R.items.couro_cru||0,hide);}
  const M=open(w,saved),m=M.fauna.animals.find(q=>q.id===a.id);M.clock.setMinutes(m.life.matureAt);renewWildlife(M,{absent:true});assert(!m.young&&m.renderScale===1&&m.hp===p.adultHP);assert.equal(m.sheet,target.sheet);
  for(const q of [g,R,M]){q.terminal.dispose();q.cmd.dispose();}
  tested.add(k);console.log('OK sessão',k,w.code,'nascimento, Canvas, save, crescimento');
 }
 base.terminal.dispose();base.cmd.dispose();
}
assert.deepEqual([...tested].sort(),names.sort());G.terminal.dispose();G.cmd.dispose();
