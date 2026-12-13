import assert from 'node:assert/strict';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
import {stageRegionSave} from '../../js/save/regionState.js';
import {makePortableExport,parsePortableImport} from '../../js/save/portableSave.js';
import {WATER_KIND,TILE} from '../../js/world/constants.js';
import {CONFIG} from '../../js/core/config.js';
import {EVA_ID} from '../../js/data/veteranCompanions.js';
import {catDry,catSnapshot,drawVeteranCat} from '../../js/systems/veteranCompanions.js';
import {lineOfSight} from '../../js/engine/perception.js';
process.env.CODE='V5-E-1808-1997';process.env.W='800';process.env.H='450';
const {G,tap,step}=await import('./harness.mjs');const p=G.player,d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),{FOOT_W:w,FOOT_H:h}=CONFIG.PLAYER;
G.clock.setMinutes(5*1440+720);G.applyCalendar();G.terminal.run('veterano chamar');for(let i=0;i<160&&!G.veteran.active;i++)G.update(.1);
const a=G.veteran.active,c=a?.companions[0];assert(c?.id===EVA_ID);
const position=(target,min,max,filter=()=>true)=>{for(let r=min;r<=max;r+=4)for(let i=0;i<24;i++){const q={x:target.x+Math.cos(i*Math.PI/12)*r,y:target.y+Math.sin(i*Math.PI/12)*r};if(filter(q)&&G.agentPhysics.free(p,q.x,q.y,w,h,(x,y)=>catDry(G,x,y))&&lineOfSight(G.collision,q.x,q.y-5,target.x,target.y-3)){Object.assign(p,q);G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);return true;}}return false;};
a.pause=60;c._hold=30;assert(position(c,16,22,q=>d(q,c)<d(q,a)));G.update(.016);assert.equal(G.veteranCatNear(),c);assert.equal(G.interaction.target.veteranCat,c);
tap('KeyE');assert.equal(G.menu.kind,'companion');assert(G.menu.choose(0));assert.equal(G.dialog.title,'Eva');G.dialog.close();assert(G.veteran.catMemory[EVA_ID]);
assert(G.veteranCatInteract(c));assert(G.menu.choose(1));assert.equal(c.pose,'look');
const original=G.veteranRand;G.veteranRand=(a,label)=>label==='cat-pet'?.9:original.call(G,a,label);assert(G.veteranCatInteract(c));assert(G.menu.choose(2));assert.equal(G.veteran.catMemory[EVA_ID].petCount,1);assert(G.veteranCatInteract(c));G.menu.choose(2);assert.equal(G.veteran.catMemory[EVA_ID].petCount,1);G.veteranRand=original;
// Threat uses physical body detection, injected dangerous source to isolate behavior.
const originalThreat=G.veteranThreat;const threat={x:c.x-20,y:c.y};G.veteranThreat=q=>q===c?threat:null;c._dangerCheck=0;c._hold=0;
G.update(.1);assert(c._fear>0);assert.equal(c.mode,'avoid');assert(!G.veteranCatCalm(c));assert(!G.fauna.animals.includes(c));G.veteranThreat=originalThreat;c._fear=0;c._target=null;c._hold=30;c.mode='wait';a.pause=60;
// Simulate an already-known veteran with cordial affinity; use the real conversation.
G.veteran.encounters=2;G.veteran.dialogueHistory=[{encounter:1,dialogue:'first-shore',choice:'1'}];G.veteran.dialogueSeen=['first-shore'];G.veteran.relationship.affinity=24;
assert(position(a,20,36));assert(!G.veteranDialogueContext(a).catLessonPresent);G.veteran.relationship.affinity=25;
// Keep Eva within visible range; actual positions unchanged.
assert(G.veteranDialogueContext(a).catLessonPresent);assert(G.veteranTalk(a));assert.equal(a.dialogueId,'cats-lesson-present');tap('Escape');assert(!G.veteran.lessons.catFamiliarity);assert(!a.talked);assert(G.veteranTalk(a));assert(G.dialog.choose(0));assert(G.veteran.lessons.catFamiliarity);assert(G.skills.journal.includes('paciencia_felina'));assert(G.familiarContext().catLesson);assert(!G.dialog.choose(0));G.dialog.close();
assert(!G.veteranDialogueContext(a).catLessonPresent);const raw=JSON.parse(JSON.stringify(G.serialize()));assert(validateSave(raw).ok,validateSave(raw).error);
const broken=structuredClone(raw);broken.veteran.lessons.catFamiliarity.day=999999;assert(!validateSave(broken).ok);
const stage=stageRegionSave({...raw,scene:null,boat:{...raw.boat,state:'sailing'}},'N','test',{x:100,y:100});assert(stage);assert.equal(stage.save.veteran.active,null);assert.deepEqual(stage.save.veteran.lessons,raw.veteran.lessons);assert(validateSave(stage.save).ok);
// Real ford: lone adult can cross, group with kitten must detour.
const W=G.world,ix=W.waterKind.findIndex(k=>k===WATER_KIND.FORD),x=(ix%W.W)*TILE+16,y=Math.floor(ix/W.W)*TILE+16;assert(ix>=0);assert(G.veteranTerrain(x,y));assert(!G.veteranTravelTerrain(a,x,y));assert(!catDry(G,x,y));
// Draw with strict Canvas argument contract + flooded appearance, no paw shadow in water.
const calls=[];const ctx={beginPath(){},ellipse(...args){assert.equal(args.length,7);calls.push('ellipse');},fill(){calls.push('fill');},stroke(){calls.push('stroke');},drawImage(...args){calls.push(args);}};
const depth=G.waterDepthAt;try{G.waterDepthAt=()=>1;drawVeteranCat(G,ctx,c);assert(calls.includes('stroke'));assert(!calls.includes('fill'));assert(calls.find(Array.isArray)[4]<36);}finally{G.waterDepthAt=depth;}
// Indoor save: group remains in exterior, no updates or rendering in interior.
const before=catSnapshot(c);assert(G.enterCave(0));for(let i=0;i<30;i++)G.update(.1);assert.deepEqual(catSnapshot(c),before);assert.equal(G.veteranCatEntities(G.veteranView()).length,0);const inside=JSON.parse(JSON.stringify(G.serialize()));assert(validateSave(inside).ok);
const portable=await makePortableExport(inside),parsed=await parsePortableImport(portable.bytes);assert(parsed.ok);
const R=new Session({world:G.world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save:parsed.data,deferBindings:true});assert(R.cave);assert(R.veteran.active);assert(R.leaveCave(true));assert.equal(R.veteran.active.companions.length,1);assert.deepEqual(catSnapshot(R.veteran.active.companions[0]),before);assert(R.skills.journal.includes('paciencia_felina'));assert(R.familiarContext().catLesson);assert(validateSave(JSON.parse(JSON.stringify(R.serialize()))).ok);
const h1=R.placeHome('oca_4',R.player.x+120,R.player.y+120);assert(R.enterHouse(h1));assert(R.cave.isHouse);for(let i=0;i<8;i++)R.update(.1);assert.equal(R.veteranCatEntities(R.veteranView()).length,0);assert(R.leaveHouse(true));assert.deepEqual(catSnapshot(R.veteran.active.companions[0]),before);
console.log('OK | menu real, carinho não cumulativo, proteção e fuga, lição cordial confirmada, diário, portabilidade, vau, água renderizada e interior/restauração.');
