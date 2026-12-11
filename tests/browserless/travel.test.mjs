import assert from 'node:assert/strict';
process.env.CODE='V3-E-1808-1997';
process.env.W='800';process.env.H='480';
const {G,step,tap}=await import('./harness.mjs');
const {travelOffer,safeArrival}=await import('../../js/game/regionTravel.js');
const {validateSave}=await import('../../js/save/saveData.js');
const {makePortableExport,parsePortableImport}=await import('../../js/save/portableSave.js');
const app=G.app;app.slot=1;
const current=()=>app.session;
const tick=async (condition,limit=12000)=>{for(let i=0;i<limit;i++){if(condition())return;step(1);await new Promise(r=>setTimeout(r,1));}throw Error('timeout: '+app.status);};
const edge=(s,side)=>{
  const b=s.boat,n=s.world.W*32, x=side==='L'?n-80:80;
  b.state='sailing';b.x=x;s.player.x=x;b.hasPaddle=true;
  for(let y=80;y<n-80;y+=32){b.y=y;s.player.y=y;const offer=travelOffer(s);if(offer?.plan)return offer;}
  throw Error('no edge');
};
const choose=()=>{tap('KeyE');assert.equal(current().menu.kind,'travel');tap('KeyE');assert.equal(app.mode,'traveling');};
const complete=async()=>tick(()=>app.mode==='playing');
G.items.madeira=19;G.vitals.energy=100;G.vitals.water=100;
let off=edge(G,'L');assert.match(off.blocked,/Construa/);
G.hideCanoe();G.makeBuiltCanoe(G.boat.x,G.boat.y,false);
G.canoe.built=true;G.canoe.max=80000;G.canoe.dur=64000;
off=edge(G,'L');assert.equal(off.plan.to,'L');assert.equal(off.blocked,null);
G.canoe.dur=100;assert.match(travelOffer(G).blocked,/25%/);G.canoe.dur=64000;
G.vitals.energy=19;assert.match(travelOffer(G).blocked,/Energia/);G.vitals.energy=100;
G.vitals.water=19;assert.match(travelOffer(G).blocked,/Hidratação/);G.vitals.water=100;
G.regionAtlas.reveal(G.player.x,G.player.y,G.clock.minutes);
const pet=G.fauna.animals.find(a=>a.species==='gato'&&G.fauna.traversable(a,a.x,a.y));assert.ok(pet);
pet.familiarity={trust:80,day:0,feeds:2,lastFed:G.clock.minutes};
pet.companion={bonded:true,mode:'follow',name:'Caju',anchor:{x:pet.x,y:pet.y},last:{x:pet.x,y:pet.y}};
G.gps.wp={tx:40,ty:50};
const before=G.serialize(), original=app.store.save.bind(app.store);
// Cancelamento antes do checkpoint.
choose();tap('Escape');await complete();assert.equal(current(),G);assert.match(G.state.toast.text,/cancelada/);
// Geração falha: a origem permanece ativa.
globalThis.__generateOverride=async()=>{throw Error('teste de geração');};
choose();await complete();assert.equal(current(),G);assert.match(G.state.toast.text,/teste de geração/);
delete globalThis.__generateOverride;
// falha da gravação de chegada: a origem persistida continua válida.
let count=0;app.store.save=async (...args)=>++count===2?{ok:false,error:'teste quota'}:original(...args);
choose();await complete();assert.equal(current(),G);assert.match(G.state.toast.text,/teste quota/);assert.equal((await app.store.load(1)).data.atlas.active,'C');
app.store.save=original;
// geração real, chegada, mapa e inventário global.
choose();await complete();const L=current();assert.notEqual(L,G);assert.equal(L.regionAtlas.active,'L',L.state.toast?.text);
assert.equal(L.items.madeira,19);assert.equal(L.canoe.max,80000);assert.equal(L.canoe.dur,64000);assert.equal(L.boat.sailing,true);assert.ok(L.boat.fits(L.boat.x,L.boat.y));
assert.ok(!L.companionList().length);assert.ok(L.regionAtlas.archives.C.state.agents.animals.find(a=>a.id===pet.id).companion);assert.equal(L.gps.wp,null);
assert.ok(L.regionAtlas.counts.C>=before.atlas.regions.C.chart.replaceAll('0','').length);assert.ok(L.regionAtlas.counts.L>0);assert.equal(Object.keys(L.regionAtlas.archives).length,1);
const loaded=await app.store.load(1);assert.equal(loaded.data.atlas.active,'L');assert.ok(validateSave(loaded.data).ok);
const portable=await makePortableExport(loaded.data);assert.deepEqual((await parsePortableImport(portable.bytes)).data,loaded.data);
L.items.madeira=23;L.clock.minutes+=120;L.vitals.energy=100;L.vitals.water=100;
edge(L,'O');choose();await complete();const C=current();
assert.equal(C.regionAtlas.active,'C',C.state.toast?.text);assert.equal(C.items.madeira,23);assert.equal(C.canoe.max,80000);assert.ok(C.regionAtlas.archives.L);assert.ok(!C.regionAtlas.pendingCatchup);
assert.equal(C.fingerprint,before.fingerprint);assert.deepEqual(C.gps.wp,{tx:40,ty:50});assert.equal(C.companionList().find(p=>p.id===pet.id).companion.name,'Caju');
const {Session}=await import('../../js/game/session.js');
const stored=(await app.store.load(1)).data;
const reopened=new Session({world:C.world,assets:C.assets,renderer:C.renderer,input:C.input,onCopy:async()=>{},save:stored,deferBindings:true});
assert.equal(reopened.regionAtlas.active,'C');assert.equal(reopened.companionList().find(p=>p.id===pet.id).companion.name,'Caju');assert.equal(reopened.items.madeira,23);reopened.terminal.dispose();reopened.cmd.dispose();
assert.equal((await app.store.load(1)).data.atlas.active,'C');assert.equal(C.regionAtlas.rootCode,before.code);
console.log('OK | travessia real: progressão, cancelamento, rollback de gravação, 400×400 ida/volta, persistência e .perdido.');
