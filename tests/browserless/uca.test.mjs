import fs from 'node:fs';
import assert from 'node:assert/strict';
process.env.CODE='V4-E-1808-1997';process.env.W='960';process.env.H='540';
const {G,shot}=await import('./harness.mjs');
const {Session}=await import('../../js/game/session.js');
const {generateWorld}=await import('../../js/world/index.js');
const {parseCode}=await import('../../js/world/seed.js');
const {tideAt}=await import('../../js/world/tides.js');
const {crabStep}=await import('../../js/systems/crabs.js');
const {lineOfSight}=await import('../../js/engine/perception.js');
const {OBJECT_DEFS}=await import('../../js/data/objects.js');
const {canCaptureCrab,captureCrab}=await import('../../js/game/crabCapture.js');
const {renewWildlife}=await import('../../js/systems/ecology.js');
const {validateSave}=await import('../../js/save/saveData.js');
const {makePortableExport,parsePortableImport}=await import('../../js/save/portableSave.js');
if(!process.env.OLD_TEST_SAVE)throw Error('Informe OLD_TEST_SAVE=Perdido-Teste-Mares-Manguezal-0.4.3b.perdido');
const prev=(await parsePortableImport(fs.readFileSync(process.env.OLD_TEST_SAVE))).data,w=await generateWorld(parseCode(prev.code).code);
const reopen=s=>new Session({world:w,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save:s,deferBindings:true});
const S=reopen(prev),f=S.fauna,root=S.regionAtlas.rootCode;
assert.equal(S.regionAtlas.active,'S');assert.equal(S.fingerprint,prev.fingerprint);
const old=new Map(prev.agents.animals.map(a=>[a.id,a.species]));
for(const a of f.animals)if(old.has(a.id))assert.equal(old.get(a.id),a.species);
let rise=Math.ceil(S.clock.minutes)+150;while(!(tideAt(rise-1,root).stage===0&&tideAt(rise,root).stage===1&&(rise-95)%1440>=420&&(rise-95)%1440<=960))rise++;
S.clock.setMinutes(rise-95);S.tideStep();assert.equal(S.tide.info.stage,0);
const p=S.player,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const crabs=f.animals.filter(a=>a.species==='uca').sort((a,b)=>dist(a,p)-dist(b,p));
let crab,near,far,roam;
outer:for(const a of crabs){
 if(!S.tide.potential(S.tide.index(a.x,a.y-1)))continue;
 if(w.objects.some(o=>{const d=OBJECT_DEFS[o.type],s=d.sprite;return d.collider&&s&&s[1]>30&&Math.abs(o.x-a.x)<s[0]/2+8&&o.y>a.y&&o.y-s[1]<a.y;}))continue;
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const q={x:a.x+dx*16,y:a.y+dy*16},r={x:a.x-dx*10,y:a.y-dy*10};
  if(!S.footFree(q.x,q.y)||!f.tileOk(a,r.x,r.y))continue;
  if(dist(f.collision.moveFoot(a.x,a.y,...a.def.foot,-dx*10,-dy*10),r)>1)continue;
  for(const [fx,fy] of [[dx,dy],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]]){
   const o={x:a.x+fx*76,y:a.y+fy*76};if(!S.footFree(o.x,o.y)||!lineOfSight(f.collision,o.x,o.y-2,a.x,a.y-2)||!lineOfSight(f.collision,q.x,q.y-2,a.x,a.y-2))continue;
   if(dist(f.collision.moveFoot(r.x,r.y,...a.def.foot,dx*10,dy*10),a)>1)continue;
   crab=a;near=q;far=o;roam=r;break outer;
  }
 }
}
assert.ok(crab,'toca acessível');
Object.assign(p,far);S.activeHand=null;S.lanternOff=true;S.torch=null;S.stub=null;
p.setPosture('stand');Object.assign(f,{night:false,playerLit:false,rain:false,minutes:S.clock.minutes,_player:p});
Object.assign(crab,{...roam,state:'idle',anim:'idle',target:null,sheltered:false,alpha:1});
for(const a of S.companionList()){a.companion.mode='follow';a.companion.anchor={...far};a.companion.last={...far};}
S.regionAtlas.reveal(p.x,p.y,S.clock.minutes);S.state.toast=null;S.camera.snapTo(...S.camTarget(),S.renderer.width,S.renderer.height);S.render();
const snap=JSON.parse(JSON.stringify(S.serialize()));assert.equal(validateSave(snap).ok,true);
assert.deepEqual(Object.keys(snap.atlas.regions).sort(),['C','S']);assert.equal(S.companionList().length,2);
const portable=await makePortableExport(snap);assert.deepEqual((await parsePortableImport(portable.bytes)).data,snap);
if(process.env.EXPORT_TEST_SAVE){fs.writeFileSync(process.env.EXPORT_TEST_SAVE,portable.bytes);await shot('perdido_043c_uca');}
const R=reopen(snap),a=R.fauna.animals.find(q=>q.id===crab.id),RF=R.fauna,rp=R.player;
assert.ok(a&&a.species==='uca');assert.ok(dist(a,roam)<.2);
Object.assign(RF,{night:false,playerLit:false,rain:false,minutes:R.clock.minutes,_player:rp});
Object.assign(rp,near);rp.setPosture('stand');assert.equal(canCaptureCrab(R,a),false);
const origin={x:a.x,y:a.y};let frames=0;
while(!a.sheltered&&frames++<90){const old={x:a.x,y:a.y};crabStep(RF,a,1/60,rp);assert.ok(dist(old,a)<1.1);}
assert.ok(a.sheltered&&dist(a,{x:a.homeX,y:a.homeY})<=2);assert.ok(dist(origin,a)>5);
R.faunaEvents();assert.ok(R.skills.journal.includes('uca'));const xp=R.skills.xp.exploracao;R.mark('uca');assert.equal(R.skills.xp.exploracao,xp);
assert.equal(canCaptureCrab(R,a),false);assert.ok(!RF.visible(a.x-50,a.y-50,a.x+50,a.y+50).includes(a));
const hidden=reopen(JSON.parse(JSON.stringify(R.serialize()))),h=hidden.fauna.animals.find(q=>q.id===a.id);
assert.ok(h.sheltered&&h.state==='den');assert.ok(hidden.skills.journal.includes('uca'));
Object.assign(rp,far);for(let k=0;k<300;k++)crabStep(RF,a,1/60,rp);assert.ok(!a.sheltered);
let crest=rise;while(tideAt(crest,root).stage!==2)crest++;R.clock.setMinutes(crest);R.tideStep();
for(let k=0;k<180;k++)crabStep(RF,a,1/60,rp);assert.ok(a.sheltered);assert.equal(canCaptureCrab(R,a),false);
assert.ok(!RF.visible(a.x-50,a.y-50,a.x+50,a.y+50).some(q=>q.kind==='uca_burrow'&&q.animalId===a.id));
let low=crest;while(tideAt(low,root).stage!==0)low++;R.clock.setMinutes(low);R.tideStep();
for(let k=0;k<300;k++)crabStep(RF,a,1/60,rp);assert.ok(!a.sheltered);
Object.assign(a,{x:a.homeX,y:a.homeY,state:'idle',target:null});
Object.assign(rp,near);rp.setPosture('crawl');R.activeHand=null;rp.wading=false;rp.inWater=false;rp.swimming=false;
crabStep(RF,a,1/60,rp);assert.notEqual(a.state,'flee');assert.equal(canCaptureCrab(R,a),true);const n=R.items.carne_uca||0;const act=R.actionFor(a);assert.equal(act.kind,'crabCapture');assert.equal(R.fieldActionWith(a,act),true);assert.equal(R.items.carne_uca,n+1);
captureCrab(R,a);assert.equal(R.items.carne_uca,n+1);assert.ok(R.caught.has(a.id));assert.ok(R.ecologyRenewals.has(a.id));
const harvested=JSON.parse(JSON.stringify(R.serialize()));assert.equal(validateSave(harvested).ok,true);
const H=reopen(harvested);assert.ok(!H.fauna.animals.some(q=>q.id===a.id));assert.ok(H.ecologyRenewals.has(a.id));
H.clock.setMinutes(H.ecologyRenewals.get(a.id)+1);assert.equal(renewWildlife(H,{absent:true}),1);
assert.ok(H.fauna.animals.some(q=>q.id===a.id)&&!H.caught.has(a.id));
const stove={lit:true,fuel:120,kind:'fogao',coal:0},oldCook=H.items.uca_assado||0;const roast=H.fireOptions(stove).find(x=>x.op==='roast'&&x.item==='carne_uca');assert.ok(roast);H.fireAct(stove,roast);assert.equal(H.items.uca_assado,oldCook+1);
for(const q of [G,S,R,hidden,H]){q.terminal.dispose();q.cmd.dispose();}
console.log('OK | fuga sem teleporte, maré alta/baixa, captura furtiva, renovação, conquista e save portátil; toca:',crab.id,'posição:',far,'crabs:',crabs.length);
