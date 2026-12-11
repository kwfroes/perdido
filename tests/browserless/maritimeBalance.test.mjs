// Compatibilidade do save da rodada anterior + cenário real exportável.
// OLD_TEST_SAVE é o .perdido da 0.4.2c com estaleiro e os dois pets.
import assert from 'node:assert/strict';
import fs from 'node:fs';
process.env.CODE='V3-E-1808-1997';process.env.W='900';process.env.H='540';process.env.WEATHER='auto';
const {G,shot}=await import('./harness.mjs');
const {Session}=await import('../../js/game/session.js');
const {validateSave}=await import('../../js/save/saveData.js');
const {makePortableExport,parsePortableImport}=await import('../../js/save/portableSave.js');
const {travelOffer,prepareTravel}=await import('../../js/game/regionTravel.js');
const {generateWorld}=await import('../../js/world/index.js');
const {weatherAt}=await import('../../js/data/weather.js');
const {marineAt}=await import('../../js/world/marine.js');
const {marineForces,seaRepairRisk}=await import('../../js/systems/marinePhysics.js');
const path=process.env.OLD_TEST_SAVE;if(!path)throw Error('Informe OLD_TEST_SAVE.');
const previous=(await parsePortableImport(fs.readFileSync(path))).data;
assert.ok(validateSave(previous).ok);assert.equal(previous.boat.wear.sailboat,true);
const reopen=(world,save)=>new Session({world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save,deferBindings:true});
const S=reopen(G.world,previous);assert.equal(S.boatPassengers().length,2);assert.equal(S.harbors.length,1);assert.equal(S.boat.cargo.items.madeira,3);
// Recarrega um save legado da faixa antiga de 64–79 px sem perder o barco.
const edge=structuredClone(previous);let ey;
for(let y=128;y<12672;y+=32)if(S.boat.fits(80,y)){ey=y;break;}
assert.ok(ey);Object.assign(edge.boat,{x:70,y:ey});Object.assign(edge.player,{x:70,y:ey});
const migrated=reopen(G.world,edge);assert.equal(migrated.boat.x,80);assert.equal(migrated.boatPassengers().length,2);assert.equal(migrated.boat.cargo.items.madeira,3);assert.equal(migrated.canoe.dur,previous.boat.wear.dur);migrated.terminal.dispose();migrated.cmd.dispose();
S.boat.cabin=false;S.vitals.energy=100;S.vitals.water=100;S.boat.y=S.player.y=100;
let offer;for(let x=128;x<12672;x+=32){S.boat.x=S.player.x=x;S.syncBoatPassenger(0);offer=travelOffer(S,'N');if(offer&&!offer.blocked)break;}
assert.ok(offer&&!offer.blocked);
const staged=await prepareTravel(S.serialize(),offer,{generate:generateWorld});
const N=reopen(staged.world,staged.save),p=N.marine,b=N.boat;
let spot=null,score=Infinity;
for(let y=8;y<p.H-8;y++)for(let x=8;x<p.W-8;x++){
 const i=y*p.W+x,type=p.types[i],d=p.depth[i],px=x*32+16,py=y*32+16;
 if(type<2||type>3||d<20||d>30||!b.fits(px,py))continue;
 // Preferir mar tempestuoso perto de alguma costa; prioriza norte.
 const k=(3-type)*250+d*10+Math.abs(x-200)*.1+y*.04;
 if(k<score){score=k;spot={x:px,y:py,type,d};}
}
assert.ok(spot);Object.assign(b,{x:spot.x,y:spot.y,dir:2});Object.assign(N.player,{x:spot.x,y:spot.y});
let stormMinute;for(let m=N.clock.minutes;m<N.clock.minutes+21*1440;m+=15){const w=weatherAt(N.weather.key,m);if(w.state==='storm'&&w.rain>.7){stormMinute=m;break;}}
assert.ok(stormMinute!==undefined);N.clock.setMinutes(stormMinute);N.weather.force=null;N.weather.update(stormMinute,0);assert.equal(N.weather.now.state,'storm');
N.canoe.dur=N.canoe.max*.78;N.vitals.energy=86;N.vitals.water=92;N.vitals.hunger=90;
N.syncBoatPassenger(0);assert.ok(N.boatPassengers().every(a=>a.companion.cabin));N.regionAtlas.reveal(b.x,b.y,N.clock.minutes);
Object.assign(N.items,{remo:1,madeira:80,corda:40,cabaca_cheia:8,peixe_assado:12});
const f=marineForces(N.marine,b.x,b.y,{weather:N.weather.now,minutes:N.clock.minutes,phase:N.marinePhase,built:true,reinforced:true,sailboat:true,energy:N.vitals.energy});
assert.ok(f.sea.type.id>=2&&f.abrasion>0);assert.ok(seaRepairRisk(f,0,true,true,true)>.35);
N.camera.snapTo(...N.camTarget(),N.renderer.width,N.renderer.height);N.render();
const snap=JSON.parse(JSON.stringify(N.serialize()));const result=validateSave(snap);assert.ok(result.ok,result.error);assert.ok(snap.atlas.archives.C.state.harbors.length===1);
const file=await makePortableExport(snap);assert.deepEqual((await parsePortableImport(file.bytes)).data,snap);
if(process.env.EXPORT_TEST_SAVE){fs.writeFileSync(process.env.EXPORT_TEST_SAVE,file.bytes);await shot('perdido_042d_teste_mar');}
const check=reopen(N.world,snap);assert.equal(check.boatPassengers().length,2);assert.equal(check.boat.cargo.items.madeira,3);assert.equal(check.boat.x,b.x);assert.equal(marineAt(check.marine,b.x,b.y).type.id,spot.type);
for(const g of [S,N,check]){g.terminal.dispose();g.cmd.dispose();}
console.log('OK | save 0.4.2c importado, 2 pets e carga, região Norte, temporal real, ida e estaleiro arquivado. Tipo:',spot.type,'profundidade:',spot.d,'dia:',snap.clock.day);
