import assert from 'node:assert/strict';
import fs from 'node:fs';
process.env.CODE='V5-E-1808-1997';process.env.W='960';process.env.H='540';
const {G,shot}=await import('./harness.mjs');
const {Session}=await import('../../js/game/session.js');
const {generateWorld}=await import('../../js/world/index.js');
const {parseCode}=await import('../../js/world/seed.js');
const {worldFingerprint}=await import('../../js/save/worldState.js');
const {validateSave}=await import('../../js/save/saveData.js');
const {makePortableExport,parsePortableImport}=await import('../../js/save/portableSave.js');
const {travelOffer,prepareTravel}=await import('../../js/game/regionTravel.js');
const {weatherAt}=await import('../../js/data/weather.js');
const {climateAt}=await import('../../js/systems/thermal.js');
const reopen=(world,save)=>new Session({world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save,deferBindings:true});
const exportSave=async(s,path,screen)=>{
 s.regionAtlas.reveal(s.player.x,s.player.y,s.clock.minutes);
 s.state.toast=null;s.camera.snapTo(...s.camTarget(),s.renderer.width,s.renderer.height);s.render();
 const snap=JSON.parse(JSON.stringify(s.serialize()));assert.ok(validateSave(snap).ok,validateSave(snap).error);
 assert.deepEqual(Object.keys(snap.atlas.regions).sort(),['C','O']);
 const portable=await makePortableExport(snap);
 assert.deepEqual((await parsePortableImport(portable.bytes)).data,snap);
 if(path){fs.writeFileSync(path,portable.bytes);await shot(screen);}
 return snap;
};
let S;
if(process.env.OLD_TEST_SAVE){
 const old=(await parsePortableImport(new Uint8Array(fs.readFileSync(process.env.OLD_TEST_SAVE)))).data;
 const w=await generateWorld(parseCode(old.code).code);assert.equal(worldFingerprint(w),old.fingerprint);
 S=reopen(w,old);assert.equal(S.vitals.temperature,50);
}else{
 G.hideCanoe();G.makeBuiltCanoe(G.boat.x,G.boat.y,false,true,true);
 Object.assign(G.canoe,{built:true,reinforced:true,sailboat:true,max:180000,dur:175000,broken:false,repairs:0});
 Object.assign(G.boat,{state:'sailing',hasPaddle:true,cabin:false,dir:6});G.items.remo=1;G.ensureDur();
 let offer;for(let y=160;y<12640;y+=32){Object.assign(G.boat,{x:100,y});Object.assign(G.player,{x:100,y});offer=travelOffer(G,'O');if(offer&&!offer.blocked)break;}
 assert.ok(offer&&!offer.blocked);const staged=await prepareTravel(G.serialize(),offer,{generate:generateWorld});S=reopen(staged.world,staged.save);
}
S.boat.state='moored';S.boat.cabin=false;S.vitals.heal();S.weather.force=null;
const w=S.world;
let spot;
outer:for(let ty=5;ty<w.H-5;ty++)for(let tx=5;tx<w.W-8;tx++){
 const x=tx*32+16,y=ty*32+24;
 if(w.cold[ty*w.W+tx]!==4)continue;
 const sample=[[0,0],[20,0],[40,0],[60,0],[80,0],[100,0],[100,-24],[120,-24],[120,0],[100,20],[80,20]];
 if(sample.every(([a,b])=>S.footFreeOnLand(x+a,y+b)&&w.cold[Math.floor((y+b-1)/32)*w.W+Math.floor((x+a)/32)]===4)){spot={x,y};break outer;}
}
assert.ok(spot);Object.assign(S.player,{...spot,facing:'right',swimming:false,wading:false,inWater:false});
// Cenário naturalmente nevando: o clima não precisa ser persistido.
let snowMinute=null;
for(let day=64;day<100&&snowMinute===null;day++)for(let h=1;h<6;h++){
 const minute=day*1440+h*60,w0=weatherAt(S.weather.key,minute);
 if(w0.rain>.2){snowMinute=minute;break;}
}
assert.ok(snowMinute!==null);S.clock.setMinutes(snowMinute);S.applyCalendar();S.weather.update(S.clock.minutes,0);S.weather.setSnow(S.climateLocal().snow);assert.ok(S.weather.now.snow);
const shelter=S.attachHome({type:'abrigo',x:spot.x+120,y:spot.y+17});
const f=S.fires.add(spot.x+112,spot.y+2,480);f.lit=true;S.attachFire(f);f.obj.img=S.assets[S.fires.frame(f,0)];
const bed=S.attachHome({type:'cama',x:spot.x+140,y:spot.y-8});
const exposed=S.envFor();assert.ok(exposed.thermal.cold===4&&!exposed.thermal.roof&&!exposed.fire);
S.vitals.temperature=32;S.vitals.wetness=.35;
Object.assign(S.items,{madeira:20,cabaca_cheia:4,peixe_assado:8,capa_folhas:1,kit_fogueira:1});S.ensureDur();
const before=S.vitals.temperature;
const snap=await exportSave(S,process.env.EXPORT_COLD_SAVE,'perdido_044c_frio');
const loaded=reopen(w,snap);assert.equal(loaded.vitals.temperature,32);assert.equal(loaded.vitals.wetness,.35);
// Novo campo validado, legado inicia em 50 e umidade zero.
const invalid=structuredClone(snap);invalid.vitals.temperature=101;assert.ok(!validateSave(invalid).ok);
const invalidWet=structuredClone(snap);invalidWet.vitals.wetness=-1;assert.ok(!validateSave(invalidWet).ok);
// Noite protegida em casa com fogão abastecido: conquista real pelo fluxo de sono.
loaded.clock.setMinutes(Math.floor(snowMinute/1440)*1440+22*60);loaded.weather.force='clear';loaded.weather.update(loaded.clock.minutes,0);loaded.vitals.heal();
const house=loaded.attachHome({type:'casa',x:spot.x+200,y:spot.y});
assert.ok(loaded.enterHouse(house));const stove=loaded.fires.add(loaded.player.x+25,loaded.player.y,480);stove.scene=loaded.cave.id;stove.kind='fogao';stove.lit=true;loaded.attachFire(stove);
assert.equal(loaded.envFor().thermal.roof,'interior');assert.ok(loaded.envFor().thermal.cold);
loaded.startSleep({type:'cama',x:loaded.player.x,y:loaded.player.y});loaded.sleepStep(3);
assert.ok(loaded.skills.journal.includes('frio'),'conquista Além do Frio');assert.ok(loaded.vitals.temperature>=40&&loaded.vitals.temperature<60);
S.vitals.update(90,0,{},{...exposed});assert.ok(S.vitals.temperature<before&&S.vitals.thermal.critical);
assert.ok(S.vitals.hp<S.vitals.maxHp);
Object.assign(S.player,{x:spot.x+100,y:spot.y-10});assert.ok(S.envFor().thermal.roof&&S.envFor().fire);
const coldValue=S.vitals.temperature;S.vitals.thermalStep(120,S.envFor().thermal);assert.ok(S.vitals.temperature>coldValue+20);
S.vitals.heal();S.terminal.run('temperatura 70');assert.equal(S.vitals.thermal.key,'hot');assert.match(S.terminal.run('status'),/equilíbrio térmico 70/);
S.state.debugLevel=0;S.touchMode=false;S.render();assert.ok(S.hudHits.temperature);S.touchMode=true;S.render();assert.ok(S.hudHits.temperature.y>S.hudHits.water.y);
S.state.debugLevel=2;S.render();assert.ok(!S.hudHits.temperature);S.state.debugLevel=0;S.touchMode=false;
// Viaja de volta: temperatura e umidade são globais, o histórico da serra fica preservado.
S.boat.state='sailing';S.boat.cabin=false;S.vitals.heal();S.vitals.temperature=68;S.vitals.wetness=.2;
let offer;for(let y=160;y<12640;y+=32){Object.assign(S.boat,{x:12700,y});Object.assign(S.player,{x:12700,y});offer=travelOffer(S,'C');if(offer&&!offer.blocked)break;}
assert.ok(offer&&!offer.blocked);const staged=await prepareTravel(S.serialize(),offer,{generate:generateWorld});
const H=reopen(staged.world,staged.save);assert.equal(H.vitals.temperature,68);assert.equal(H.vitals.wetness,.2);
H.boat.state='moored';H.weather.force=null;
let hotMinute=null;for(let day=Math.floor(snowMinute/1440)+1;day<Math.floor(snowMinute/1440)+30;day++){
 const m=day*1440+14*60,w0=weatherAt(H.weather.key,m);if(w0.cloud<.05&&w0.rain<.05){hotMinute=m;break;}
}
assert.ok(hotMinute!==null);H.clock.setMinutes(hotMinute);H.applyCalendar();H.weather.update(H.clock.minutes,0);
let hot=null;
// Área aberta no sertão, com espaço suficiente para se mover e construir abrigo.
outer2:for(let ty=4;ty<H.world.H-4;ty++)for(let tx=4;tx<H.world.W-4;tx++){
 const x=tx*32+16,y=ty*32+24;
 if(H.world.zone[ty*H.world.W+tx]!==1)continue;
 if(![[-2,0],[2,0],[0,-2],[0,2]].every(([a,b])=>H.world.zone[(ty+b)*H.world.W+tx+a]===1))continue;
 if(!H.footFreeOnLand(x,y)||H.underCanopy(x,y))continue;
 if(H.index.near(x-60,y-35,x+60,y+110,[]).some(o=>o.bounds.x<x+9&&o.bounds.x+o.bounds.w>x-9&&o.bounds.y<y-10&&o.bounds.y+o.bounds.h>y-25&&o.y>y))continue;
 if([[32,0],[32,24],[72,0],[96,0],[96,-20]].every(([a,b])=>H.footFreeOnLand(x+a,y+b))){hot={x,y};break outer2;}
}
assert.ok(hot);Object.assign(H.player,{...hot,facing:'down',swimming:false,inWater:false,wading:false});H.vitals.heal();H.vitals.temperature=74;
Object.assign(H.items,{cabaca_cheia:5,capacete_caveira:1,kit_abrigo:1,peixe_assado:8});H.ensureDur();
H.attachHome({type:'abrigo',x:hot.x+96,y:hot.y+16});
const hEnv=H.envFor();assert.equal(hEnv.thermal.cold,0);assert.ok(hEnv.heat&&!hEnv.thermal.roof);
await exportSave(H,process.env.EXPORT_HOT_SAVE,'perdido_044c_calor');
H.vitals.update(120,0,{running:true},hEnv);assert.equal(H.vitals.thermal.key,'hyperthermia');
H.vitals.thermalStep(180,{...hEnv.thermal,air:24,solar:0,heat:0,wind:0});assert.equal(H.vitals.thermal.key,'comfort');
for(const s of [G,S,H,loaded]){s.terminal.dispose();s.cmd.dispose();}
console.log('OK | HUD desktop/touch/debug, frio, neve, abrigo, global na travessia, calor, saves C/O, comando');
