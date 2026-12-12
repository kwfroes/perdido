import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boaStep} from '../../js/systems/serpents.js';
import {Session} from '../../js/game/session.js';
import {makePortableExport,parsePortableImport} from '../../js/save/portableSave.js';
import {validateSave} from '../../js/save/saveData.js';
import {lineOfSight} from '../../js/engine/perception.js';
process.env.CODE='V5-E-1808-1997';process.env.W='960';process.env.H='540';
const {G}=await import('./harness.mjs');
const f=G.fauna,p=G.player,boas=f.animals.filter(a=>a.species==='jiboia');assert.ok(boas.length>0);
assert.equal(G.assets.animals.jiboia.width,576);assert.ok(G.assets.itemIcons.diary.jiboia);
G.clock.setMinutes(12*60);G.applyCalendar();G.weather.update(G.clock.minutes,0);f.minutes=G.clock.minutes;
let a,spot;
outer:for(const q of boas)for(const dx of [20,-20,0])for(const dy of [0,8,-8,20,-20]){
 const z={x:q.x+dx,y:q.y+dy};const d=Math.hypot(dx,dy);
 if(d>=16&&d<=22&&G.footFreeOnLand(z.x,z.y)&&!G.waterDepthAt(z.x,z.y)&&lineOfSight(f.collision,z.x,z.y-2,q.x,q.y-2)){a=q;spot=z;break outer;}
}
assert.ok(a);
// Renderiza os oito sentidos no Canvas real, sem reconstruir o corpo.
const cv=document.createElement('canvas');cv.width=100;cv.height=100;
const ctx=cv.getContext('2d'),im=G.assets.serpentWalk;assert.ok(im);assert.equal(im.width,256);assert.equal(im.height,320);
const {drawSerpent}=await import('../../js/systems/serpents.js');
for(const dir of ['right','left','up','down','upRight','upLeft','downRight','downLeft'])for(const phase of [0,4,8,12]){
 ctx.clearRect(0,0,100,100);
 assert.ok(drawSerpent(ctx,{x:50,y:50,alpha:1,anim:'walk',_serpentDir:dir,_serpentDistance:phase},im));
 const pixels=ctx.getImageData(0,0,100,100).data;let minX=100,minY=100,maxX=-1,maxY=-1;
 for(let y=0;y<100;y++)for(let x=0;x<100;x++)if(pixels[(y*100+x)*4+3]>128){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
 const w=maxX-minX+1,h=maxY-minY+1;
 assert.ok(w>0&&h>0);
 assert.ok(['left','right'].includes(dir)?w>h*1.6:['up','down'].includes(dir)?h>w*1.35:w>16&&h>16,`${dir}: ${w}x${h}`);
}
Object.assign(p,spot,{swimming:false,wading:false,inWater:false});G.vitals.heal();p.setPosture('crawl');
G.items.cabaca_cheia=3;G.items.kit_fogueira=2;G.items.luneta=1;
G.regionAtlas.reveal(p.x,p.y,G.clock.minutes);
a.mind.needs.hunger=90;
const original=JSON.parse(JSON.stringify(G.serialize()));assert.ok(validateSave(original).ok,validateSave(original).error);
if(process.env.EXPORT_TEST_SAVE){const file=await makePortableExport(original);fs.writeFileSync(process.env.EXPORT_TEST_SAVE,file.bytes);}
assert.equal(G.actionFor(a).kind,'observeBoa');G.fieldActionWith(a,G.actionFor(a));assert.ok(G.skills.journal.includes('jiboia'));
const hp=G.vitals.hp,poison=G.vitals.poison;
f.events.push({kind:'boaBite',a});G.faunaEvents();assert.equal(G.vitals.hp,hp-8);assert.equal(G.vitals.poison,poison);
f.events.push({kind:'boaBite',a});p.swimming=true;G.faunaEvents();assert.equal(G.vitals.hp,hp-8);p.swimming=false;
a.boaDigestUntil=G.clock.minutes+2160;a.anim='digest';
G.render();
const snap=JSON.parse(JSON.stringify(G.serialize()));assert.ok(validateSave(snap).ok,validateSave(snap).error);
const file=await makePortableExport(snap),parsed=await parsePortableImport(file.bytes);assert.ok(parsed.ok);
const R=new Session({world:G.world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save:parsed.data,deferBindings:true});
assert.equal(R.fauna.animals.find(q=>q.id===a.id).boaDigestUntil,a.boaDigestUntil);
assert.ok(R.skills.journal.includes('jiboia'));
// Cache misto: método antigo ausente não bloqueia a criação nem exploração.
const method=Session.prototype.surveyRadius;delete Session.prototype.surveyRadius;
const Q=new Session({world:G.world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},deferBindings:true});
Q.exploreStep();Session.prototype.surveyRadius=method;
for(const game of [G,R,Q]){game.terminal.dispose();game.cmd.dispose();}
console.log('OK | jiboia na sessão 400×400, assets, observação, conquista, mordida sem veneno, save portátil, digestão e recuperação da luneta. Local',Math.floor(spot.x/32),Math.floor(spot.y/32));
