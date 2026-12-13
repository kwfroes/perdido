import fs from 'node:fs';
import assert from 'node:assert/strict';
process.env.CODE='V4-E-1808-1997';process.env.W='960';process.env.H='540';
const {G,shot}=await import('./harness.mjs');
const {Session}=await import('../../js/game/session.js');
const {generateWorld}=await import('../../js/world/index.js');
const {parseCode}=await import('../../js/world/seed.js');
const {tideAt}=await import('../../js/world/tides.js');
const {crabStep}=await import('../../js/systems/crabs.js');
const {canCaptureCrab,captureCrab}=await import('../../js/game/crabCapture.js');
const {oysterAction,oysterReadyAt,oysterDepleted,fishAt}=await import('../../js/game/estuary.js');
const {FISH}=await import('../../js/data/items.js');
const {lineOfSight}=await import('../../js/engine/perception.js');
const {OBJECT_DEFS}=await import('../../js/data/objects.js');
const {validateSave}=await import('../../js/save/saveData.js');
const {makePortableExport,parsePortableImport}=await import('../../js/save/portableSave.js');
const src=process.env.OLD_TEST_SAVE;if(!src)throw Error('OLD_TEST_SAVE deve apontar para o save 0.4.3c');
const prev=(await parsePortableImport(fs.readFileSync(src))).data,w=await generateWorld(parseCode(prev.code).code);
const reopen=s=>new Session({world:w,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save:s,deferBindings:true});
const S=reopen(prev),f=S.fauna,p=S.player,root=S.regionAtlas.rootCode;
assert.equal(S.fingerprint,prev.fingerprint);assert.equal(S.regionAtlas.active,'S');
const old=new Map(prev.agents.animals.map(a=>[a.id,a.species]));for(const a of f.animals)if(old.has(a.id))assert.equal(old.get(a.id),a.species);
const bySp=sp=>f.animals.filter(a=>a.species===sp),crabs=['uca','guaiamum','aratu'].map(bySp);
assert.ok(crabs.every(a=>a.length>=4));
let rise=Math.ceil(S.clock.minutes)+180;while(!(tideAt(rise-1,root).stage===0&&tideAt(rise,root).stage===1&&(rise-90)%1440>=420&&(rise-90)%1440<=960))rise++;
S.clock.setMinutes(rise-90);S.tideStep();assert.equal(S.tide.info.stage,0);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),beds=f.props.filter(q=>q.kind==='oyster_bed');
const clear=(p,q)=>lineOfSight(f.collision,p.x,p.y-2,q.x,q.y-2);
const score=b=>crabs.reduce((s,a)=>s+Math.min(...a.map(q=>dist(q,b))),0);
beds.sort((a,b)=>score(a)-score(b));
let bed,spot;
outer:for(const b of beds){
 if(w.objects.some(o=>{const d=OBJECT_DEFS[o.type],s=d.sprite;return d.collider&&s&&s[1]>30&&Math.abs(o.x-b.x)<s[0]/2+5&&o.y>b.y&&o.y-s[1]<b.y;}))continue;
 for(const [dx,dy] of [[0,23],[23,0],[-23,0],[0,-23],[16,16],[-16,16]]){const q={x:b.x+dx,y:b.y+dy};
  if(S.footFreeOnLand(q.x,q.y)&&!S.tide.potential(S.tide.index(q.x,q.y-1))&&clear(q,b)){bed=b;spot=q;break outer;}
 }
}
assert.ok(bed,'banco acessível');Object.assign(p,spot);p.setPosture('stand');p.wading=false;p.inWater=false;p.swimming=false;
S.activeHand=null;S.lanternOff=true;S.torch=null;S.stub=null;Object.assign(S.items,{adaga:1,vara:1,anzol_ferro:6,minhoca:16,arpao:1});S.ensureDur();
const petSpots=[spot];
for(const a of S.companionList()){const q=S.petLandPoint(a,spot,80,petSpots);assert.ok(q,'terra para o companheiro');S.putPetOnLand(a,q);petSpots.push(q);}
const dock=S.boat.launchPoint(spot.x,spot.y);
if(dock&&S.boat.state==='moored'&&S.boat.sailboat){S.boat.x=dock[0];S.boat.y=dock[1];}

S.regionAtlas.reveal(p.x,p.y,S.clock.minutes);S.state.toast=null;S.camera.snapTo(...S.camTarget(),S.renderer.width,S.renderer.height);S.render();
const snap=JSON.parse(JSON.stringify(S.serialize()));assert.equal(validateSave(snap).ok,true);assert.deepEqual(Object.keys(snap.atlas.regions).sort(),['C','S']);assert.equal(S.companionList().length,2);assert.ok(S.companionList().every(q=>dist(q,spot)<85));
const portable=await makePortableExport(snap);assert.deepEqual((await parsePortableImport(portable.bytes)).data,snap);
if(process.env.EXPORT_TEST_SAVE){fs.writeFileSync(process.env.EXPORT_TEST_SAVE,portable.bytes);await shot('perdido_043d_estuario');}
const R=reopen(snap);assert.ok(R.companionList().every(q=>dist(q,spot)<85));const RF=R.fauna,rp=R.player,b=RF.props.find(q=>q.kind==='oyster_bed'&&q.x===bed.x&&q.y===bed.y);
assert.equal(oysterAction(R,b).kind,'oysterHarvest',JSON.stringify({action:oysterAction(R,b),player:{x:rp.x,y:rp.y,wading:rp.wading,inWater:rp.inWater,swimming:rp.swimming},bed:{x:b.x,y:b.y},tide:R.tide.info.stage,hand:R.activeHand}));let n=R.items.ostra_crua||0;R.fieldActionWith(b,R.actionFor(b));assert.equal(R.items.ostra_crua,n+2);assert.ok(R.skills.journal.includes('ostras'));
R.fieldActionWith(b,{kind:'oysterHarvest'});assert.equal(R.items.ostra_crua,n+2);assert.ok(oysterDepleted(R,b)&&RF.oysterDepleted(b));const at=oysterReadyAt(R,b);assert.ok(at-R.clock.minutes>=3*1440);
// Revisita/importação: o banco permanece no mapa, só as ostras grandes foram retiradas.
const H=reopen(JSON.parse(JSON.stringify(R.serialize()))),hb=H.fauna.props.find(q=>q.kind==='oyster_bed'&&q.x===b.x&&q.y===b.y);assert.ok(H.skills.journal.includes('ostras'));assert.equal(oysterReadyAt(H,hb),at);
let crest=rise;while(tideAt(crest,root).stage!==2)crest++;R.clock.setMinutes(crest);R.tideStep();
assert.ok(!RF.visible(b.x-40,b.y-40,b.x+40,b.y+40).includes(b));assert.equal(oysterAction(R,b).kind,'catchInfo');
H.clock.setMinutes(at+1);let nextLow=H.clock.minutes;while(tideAt(nextLow,root).stage!==0)nextLow++;H.clock.setMinutes(nextLow);H.tideStep();assert.equal(oysterAction(H,hb).kind,'oysterHarvest');
// Guaiamum em terra alta não se esconde automaticamente na preamar.
const gu=RF.animals.find(a=>a.species==='guaiamum');Object.assign(RF,{night:false,playerLit:false,rain:false,_player:rp});
Object.assign(rp,{x:gu.x+300,y:gu.y});for(let k=0;k<180;k++)crabStep(RF,gu,1/60,rp);assert.ok(!gu.sheltered);
let low=crest;while(tideAt(low,root).stage!==0)low++;R.clock.setMinutes(low);R.tideStep();
// Aratu: aproximação em pé -> chega à raiz e sobe gradualmente.
const ar=RF.animals.filter(a=>a.species==='aratu').find(a=>[1,-1].some(dx=>clear({x:a.x+dx*22,y:a.y},a)));
assert.ok(ar);let dx=clear({x:ar.x+22,y:ar.y},ar)?22:-22;
Object.assign(rp,{x:ar.x+dx,y:ar.y});rp.setPosture('stand');
const home={x:ar.homeX,y:ar.homeY};let climbed=false;
for(let k=0;k<180&&!ar.sheltered;k++){const pos={x:ar.x,y:ar.y},lift=ar.lift;crabStep(RF,ar,1/60,rp);assert.ok(dist(pos,ar)<1.5&&ar.lift-lift<.5);if(ar.lift>4&&ar.lift<12){climbed=true;assert.equal(canCaptureCrab(R,ar),false);const v=JSON.parse(JSON.stringify(R.serialize()));assert.equal(validateSave(v).ok,true);const arSave=v.agents.animals.find(q=>q.id===ar.id);assert.equal(arSave.crabClimb.phase,'climb');break;}}
assert.ok(climbed);const Z=reopen(JSON.parse(JSON.stringify(R.serialize()))),za=Z.fauna.animals.find(q=>q.id===ar.id);assert.equal(za.state,'climb');assert.ok(Math.abs(za.lift-ar.lift)<.11);
for(let k=0;k<180&&!ar.sheltered;k++)crabStep(RF,ar,1/60,rp);assert.ok(ar.sheltered&&ar.lift===17&&dist(ar,home)<=2);
Object.assign(rp,{x:ar.x+300,y:ar.y});for(let k=0;k<360;k++)crabStep(RF,ar,1/60,rp);assert.ok(!ar.sheltered&&ar.lift===0);
// Captura e renovação independentes das duas espécies (revalida mão livre, distância, postura).
for(const sp of ['guaiamum','aratu']){
 const a=RF.animals.filter(q=>q.species===sp).find(q=>[1,-1].some(dx=>clear({x:q.x+dx*16,y:q.y},q)));assert.ok(a);
 const d=clear({x:a.x+16,y:a.y},a)?16:-16;Object.assign(rp,{x:a.x+d,y:a.y});rp.setPosture('crawl');rp.wading=false;rp.inWater=false;rp.swimming=false;R.activeHand=null;Object.assign(a,{state:'idle',lift:0,sheltered:false});
 assert.ok(canCaptureCrab(R,a));const key=a.def.crab.food,count=R.items[key]||0;captureCrab(R,a);assert.equal(R.items[key],count+1);assert.ok(R.ecologyRenewals.has(a.id));
}
// Pesca: espécie do estuário depende da maré, com vara/anzol/isca real.
const i=w.brackish.findIndex(Boolean),water={x:i%w.W*32+16,y:Math.floor(i/w.W)*32+16,kind:w.waterKind[i]};
assert.equal(fishAt(R,water),FISH.tainha);R.clock.setMinutes(crest);R.tideStep();assert.equal(fishAt(R,water),FISH.robalo);
R.activeHand='vara';let file=R.items.file_peixe||0;assert.ok(R.startFishing({spot:water}));assert.equal(R.fishing.F,FISH.robalo);R.fishing.t=R.fishing.bite+.1;R.fishInput(true,{wasPressed:()=>false});assert.equal(R.items.file_peixe,file+2);
const stove={lit:true,fuel:120,kind:'fogao',coal:0};
for(const key of ['carne_guaiamum','carne_aratu','ostra_crua']){const act=R.fireOptions(stove).find(q=>q.op==='roast'&&q.item===key);assert.ok(act);R.fireAct(stove,act);}
for(const q of [G,S,R,H,Z]){q.terminal.dispose();q.cmd.dispose();}
console.log('OK | save portátil, 3 espécies, guaiamum na alta, aratu escalando/restaurado, ostras e pesca/assados; posição:',spot,'banco:',{x:bed.x,y:bed.y},'distâncias:',crabs.map(a=>Math.round(Math.min(...a.map(q=>dist(q,bed))))));
