import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Session} from '../../js/game/session.js';
import {makePortableExport,parsePortableImport} from '../../js/save/portableSave.js';
import {validateSave} from '../../js/save/saveData.js';
import {canObserveCat} from '../../js/systems/bigCats.js';
process.env.CODE='V5-E-1808-1997';process.env.W='960';process.env.H='540';
const {G}=await import('./harness.mjs');
const f=G.fauna,p=G.player;
const cats=f.animals.filter(a=>a.def.behavior==='bigcat');assert.ok(cats.some(a=>a.variant==='melanistic'));
G.clock.setMinutes(12*60);G.applyCalendar();G.items.luneta=1;G.items.cabaca_cheia=3;
for(const a of [cats.find(a=>a.species==='onca'&&!a.variant),cats.find(a=>a.variant==='melanistic'),cats.find(a=>a.species==='sucuarana')]){
 assert.ok(a);
 const key=a.variant==='melanistic'?'onca_preta':a.species;
 assert.ok(G.assets.quadrupeds[key]&&G.assets.quadrupedPoses[key]&&G.assets.itemIcons.diary[key]);
 const cv=document.createElement('canvas');cv.width=100;cv.height=100;const ctx=cv.getContext('2d');
 for(const dir of ['right','left','up','down','upRight','upLeft','downRight','downLeft']){
  const copy={...a,x:50,y:75,walkDir:dir,walkMoving:true,walkDistance:9,alpha:1};
  // Use actual coordinates in the game for swimming check.
  ctx.clearRect(0,0,100,100);f.drawEntity(ctx,copy,G.assets);
  assert.ok(ctx.getImageData(0,0,100,100).data.some((v,i)=>i%4===3&&v>128));
 }
 let found=false;
 for(const d of [48,40,57,66]){for(let i=0;i<16;i++){
   const ang=i*Math.PI/8,x=a.x+Math.cos(ang)*d,y=a.y+Math.sin(ang)*d;
   if(!G.footFreeOnLand(x,y)||G.waterDepthAt(x,y))continue;
   Object.assign(p,{x,y,swimming:false,wading:false,inWater:false});
   if(canObserveCat(G,a)){found=true;break;}
 }if(found)break;}
 assert.ok(found,key);
 if(process.env.EXPORT_TEST_SAVE&&key==='onca_preta'){
  const raw=JSON.parse(JSON.stringify(G.serialize()));assert.ok(validateSave(raw).ok,validateSave(raw).error);
  const file=await makePortableExport(raw);fs.writeFileSync(process.env.EXPORT_TEST_SAVE,file.bytes);
 }
 assert.equal(G.actionFor(a).kind,'observeCat');G.interaction.target=a;G.fieldAction();assert.ok(G.skills.journal.includes(key));G.dialog.close();
}
assert.equal(G.skills.fauna.onca.count,1);assert.equal(G.skills.fauna.sucuarana.count,1);
const inv=G.inventory;inv.open=true;inv.tab='skills';inv.cat=2;inv.sel=0;inv.skills=G.skills;
const surface=document.createElement('canvas');surface.width=960;surface.height=540;
for(const touch of [false,true]){inv.touch=touch;inv.draw(surface.getContext('2d'),touch?340:640,touch?210:360,G.items,G.assets.itemIcons,G.dur);assert.equal(inv.listLen(G.items),34);assert.ok(inv.hits.cells.length>0);}
inv.open=false;
const hp=G.vitals.hp,poison=G.vitals.poison;f.events.push({kind:'catStrike',a:cats[0]});G.faunaEvents();assert.equal(G.vitals.hp,hp-22);assert.equal(G.vitals.poison,poison);
const save=JSON.parse(JSON.stringify(G.serialize()));assert.ok(validateSave(save).ok,validateSave(save).error);
const portable=await makePortableExport(save);const restored=await parsePortableImport(portable.bytes);assert.ok(restored);
console.log('OK | sessão: seis atlas, três ícones, oito direções, observação dos três fenótipos, dano sem veneno e save portátil válido.');
