import assert from 'node:assert/strict';
process.env.CODE='V3-E-1808-1997';process.env.W='800';process.env.H='480';
const {G,fire,step,tap,shot}=await import('./harness.mjs');
const {regionCode}=await import('../../js/world/regions.js');
const {generateWorld}=await import('../../js/world/index.js');
const {parseCode}=await import('../../js/world/seed.js');
const {prepareTravel,travelOffer}=await import('../../js/game/regionTravel.js');
const {Session}=await import('../../js/game/session.js');
const {validateSave}=await import('../../js/save/saveData.js');
const {makePortableExport,parsePortableImport}=await import('../../js/save/portableSave.js');
G.hideCanoe();G.makeBuiltCanoe(80,80,false);G.canoe.built=true;G.canoe.max=80000;G.canoe.dur=80000;G.boat.state='sailing';G.boat.hasPaddle=true;G.boat.x=6400;G.boat.y=80;G.player.x=6400;G.player.y=80;
let offer;for(let x=80;x<12720;x+=32){G.boat.x=G.player.x=x;offer=travelOffer(G,'N');if(offer?.plan&&!offer.blocked)break;}
assert.ok(offer?.plan&&!offer.blocked);
const staged=await prepareTravel(G.serialize(),offer,{generate:generateWorld});
const S=new Session({world:staged.world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save:staged.save,deferBindings:true});
S.weather.force='clear';
function place(type){
 const m=S.marine;
 for(let y=6;y<m.H-6;y++)for(let x=6;x<m.W-6;x++){
   const i=y*m.W+x,px=x*32+16,py=y*32+16;
   if(m.types[i]===type&&m.depth[i]>=30&&[-3,3,-m.W*3,m.W*3].every(d=>m.types[i+d]===type)&&S.boat.fits(px,py)){
     S.boat.x=S.player.x=px;S.boat.y=S.player.y=py;return;
   }
 }throw Error('sem água '+type);
}
function update(n,key){if(key)fire('keydown',key);for(let i=0;i<n;i++)S.update(1/60);if(key)fire('keyup',key);}
function reset(type){place(type);S.canoe.dur=S.canoe.max;S.canoe.warned=0;S.vitals.energy=100;S.vitals.water=100;S.vitals.hunger=100;S.skills.xp.navegacao=0;S._rowAcc=0;}
reset(0);update(60,'KeyD');const calmWear=S.canoe.max-S.canoe.dur,calmEnergy=100-S.vitals.energy;
reset(2);update(60,'KeyD');const roughWear=S.canoe.max-S.canoe.dur,roughEnergy=100-S.vitals.energy;
assert.ok(roughWear>calmWear*3, [roughWear,calmWear]);assert.ok(roughEnergy>calmEnergy*1.3,[roughEnergy,calmEnergy]);
reset(3);const px=S.boat.x,py=S.boat.y;update(60);
assert.ok(Math.hypot(S.boat.x-px,S.boat.y-py)>5);
assert.ok(S.canoe.dur<S.canoe.max);assert.equal(S._rowAcc,0);assert.equal(S.skills.xp.navegacao,0);
S.inventory.open=true;const before=[S.boat.x,S.boat.y,S.canoe.dur,S.vitals.energy,S.clock.minutes];update(30,'KeyD');
assert.deepEqual([S.boat.x,S.boat.y,S.canoe.dur,S.vitals.energy,S.clock.minutes],before);S.inventory.open=false;
S.vitals.energy=0;update(1,'KeyD');assert.ok(S.seaForces.speed>0&&S.seaForces.speed<.6);update(60);assert.ok(S.vitals.energy>0);
// Trovoada agrava o desgaste e a carga; save mantém posição, casco e vitais.
reset(2);update(1);const clear=S.seaForces;S.weather.force='storm';update(1);assert.ok(S.seaForces.effort>clear.effort&&S.seaForces.abrasion>clear.abrasion);
const saved=S.serialize();assert.ok(validateSave(saved).ok);
const portable=await makePortableExport(saved);assert.deepEqual((await parsePortableImport(portable.bytes)).data,JSON.parse(JSON.stringify(saved)));
const again=new Session({world:S.world,assets:S.assets,renderer:S.renderer,input:S.input,onCopy:async()=>{},save:saved,deferBindings:true});
assert.equal(again.canoe.dur,saved.boat.wear.dur);assert.equal(again.boat.x,saved.boat.x);assert.equal(again.vitals.energy,saved.vitals.energy);
again.terminal.dispose();again.cmd.dispose();S.terminal.dispose();S.cmd.dispose();
console.log('OK | sessão: mar calmo/revolto, desgaste por ondas sem remar, energia, trovoada, XP, pausa e save portátil');
