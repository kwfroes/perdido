import assert from 'node:assert/strict';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
import {stageRegionSave} from '../../js/save/regionState.js';
import {makePortableExport,parsePortableImport} from '../../js/save/portableSave.js';
import {veteranObserved,VETERAN_RULES,newVeteranState,veteranDay} from '../../js/systems/veteran.js';
import {VETERAN_DIALOGUE_BY_ID} from '../../js/data/veteranDialogues.js';
import {VETERAN_STANCE,planVeteranResolution} from '../../js/systems/veteranRelationship.js';
import {WATER_KIND,TILE,TERRAIN} from '../../js/world/constants.js';
import {DEPTH} from '../../js/world/depth.js';
import {CONFIG} from '../../js/core/config.js';
process.env.CODE='V5-E-1808-1997';process.env.W='960';process.env.H='540';
const {G,step,tap,shot}=await import('./harness.mjs');
assert(G.assets.veteranWalk);assert.equal(G.veteran.active,null);
assert.match(G.terminal.run('veterano chamar'),/armada/);
G.clock.setMinutes(5*1440+720);G.applyCalendar();
const {FOOT_W:w,FOOT_H:h}=CONFIG.PLAYER;
for(let i=0;i<120&&!G.veteran.active;i++){G.update(.1);}
let a=G.veteran.active;assert(a,'teste precisa materializar fora da vista');
assert(!veteranObserved(a,G.veteranView(),G.player));
assert(G.agentPhysics.bodies.has(a));
assert.equal(G.veteran.encounters,1);
assert.equal(G.veteran.nextEligibleDay,11);
assert(G.veteranFree(a,a,false,false));
const start={x:a.x,y:a.y};
for(let i=0;i<180;i++){G.update(.1);if(!G.veteran.active)break;if(Math.hypot(a.x-G.player.x,a.y-G.player.y)>140){const q=G.agentPhysics.findFree(G.player,a.x-40,a.y,w,h,(x,y)=>G.veteranTerrain(x,y),64);if(q){Object.assign(G.player,q);G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);}}}
assert.equal(G.veteran.active,a,'seguir mantém a instância');
assert(Math.hypot(a.x-start.x,a.y-start.y)>45,'deslocamento real');
assert(G.veteranFree(a,a,true,false));
const near=G.agentPhysics.findFree(G.player,a.x+23,a.y,w,h,(x,y)=>G.veteranTerrain(x,y),64);
assert(near);Object.assign(G.player,near);G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);G.update(.016);
assert.equal(G.veteranNear(),a);assert.equal(G.interaction.target.npc,a);
tap('KeyE');assert(G.dialog.isOpen);assert.equal(G.dialog.title,'Viajante');assert(G.dialog.branching);assert(!a.talked);
const initial=a.dialogueId;assert(initial);const pending=JSON.parse(JSON.stringify(G.serialize()));assert(validateSave(pending).ok);assert.equal(pending.veteran.active.dialogueId,initial);assert.equal(pending.veteran.dialogueHistory.length,0);
tap('Escape');assert(!G.dialog.isOpen);assert(!a.talked);
G.initVeteran(pending);a=G.veteran.active;assert(a&&!a.talked);assert.equal(a.dialogueId,initial);G.update(.016);
assert(G.veteranTalk(a));assert.equal(G.dialog.flow.scene.id,initial);
const minute=G.clock.minutes;tap('ArrowDown');assert.equal(G.dialog.sel,1);assert.equal(G.clock.minutes,minute);assert(!a.talked);
// Simula toque na opção desenhada, sem passar pelo teclado.
G.touchMode=true;step(1);if(process.env.VETERAN_SHOT)await shot('veteran-dialogue-b');const row=G.dialog.hits.rows[1];assert(row);
assert(G.tapAt(0,0));assert(!a.talked);
assert(G.tapAt(row.x+2,row.y+2));assert(a.talked);assert.equal(G.dialog.flow.phase,'reply');
assert.equal(G.veteran.dialogueHistory.length,1);assert.equal(G.veteran.dialogueHistory[0].choice,'2');assert.equal(G.veteran.relationship.affinity,VETERAN_STANCE[VETERAN_DIALOGUE_BY_ID[initial].choices[1].stance]);assert(!G.dialog.choose(0));
step(1);const next=G.dialog.hits.next;assert(G.tapAt(next.x+2,next.y+2));assert(!G.dialog.isOpen);G.touchMode=false;
assert(!G.veteranTalk(a));assert(!G.dialog.isOpen);
// A conversa não encerra a entidade nem prende o viajante a um ponto.
let travelled=0,old={x:a.x,y:a.y};
for(let i=0;i<420;i++){
 if(Math.hypot(a.x-G.player.x,a.y-G.player.y)>100){
  const q=G.agentPhysics.findFree(G.player,a.x-48,a.y,w,h,(x,y)=>G.veteranTerrain(x,y),64);
  if(q){Object.assign(G.player,q);G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);}
 }
 G.update(.1);
 assert.equal(G.veteran.active,a);
 travelled+=Math.hypot(a.x-old.x,a.y-old.y);old={x:a.x,y:a.y};
 assert(G.veteranFree(a,a,true,false));
}
assert(travelled>160,'exploração após o diálogo: '+travelled);
assert(a.seq>0);
const raw=JSON.parse(JSON.stringify(G.serialize()));assert(validateSave(raw).ok,validateSave(raw).error);
const portable=await makePortableExport(raw),imported=await parsePortableImport(portable.bytes);assert(imported.ok);
const R=new Session({world:G.world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save:imported.data,deferBindings:true});
assert(R.veteran.active&&R.veteran.active.talked);assert.equal(R.veteran.active.x,a.x);assert.equal(R.veteran.encounters,1);assert.deepEqual(R.veteran.dialogueHistory,G.veteran.dialogueHistory);assert.equal(R.veteran.active.dialogueId,initial);assert.deepEqual(R.veteran.relationship,G.veteran.relationship);
const staged=stageRegionSave({...raw,scene:null,boat:{...raw.boat,state:'sailing'}},'N','test',{x:100,y:100});
assert(staged);assert.equal(staged.save.veteran.active,null);assert.equal(staged.save.veteran.encounters,1);assert.deepEqual(staged.save.veteran.dialogueHistory,raw.veteran.dialogueHistory);assert.deepEqual(staged.save.veteran.relationship,raw.veteran.relationship);assert(!('veteran' in staged.save.atlas.archives.C.state));assert(validateSave(staged.save).ok,validateSave(staged.save).error);
const invalid=structuredClone(raw);invalid.veteran.active.x=-1;assert(!validateSave(invalid).ok);
const legacy=structuredClone(raw);delete legacy.veteran;assert(validateSave(legacy).ok);
const oldVeteran=structuredClone(raw);delete oldVeteran.veteran.relationship;delete oldVeteran.veteran.dialogueHistory;delete oldVeteran.veteran.active.dialogueId;assert(validateSave(oldVeteran).ok);
const previous=structuredClone(raw);delete previous.veteran.relationship;assert(validateSave(previous).ok);
const corrupted=structuredClone(raw);corrupted.veteran.dialogueHistory[0].choice='fake';assert(!validateSave(corrupted).ok);
const duplicate=structuredClone(raw);duplicate.veteran.dialogueHistory.push(duplicate.veteran.dialogueHistory[0]);assert(!validateSave(duplicate).ok);
step(1); // render the actual session
// move far from the actor, leaving the camera behind; no visible deletion until continuous 12s.
const far=G.world.start;
if(Math.hypot(far.x-a.x,far.y-a.y)<1500){G.player.x=a.x>6400?1000:11000;G.player.y=a.y>6400?1000:11000;}else Object.assign(G.player,far);
G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);
a.pause=60;a.offscreen=0;
// A janela de saída é contínua: voltar à vista reinicia o contador.
G.veteranStep(8);assert.equal(G.veteran.active,a);
const distant={x:G.player.x,y:G.player.y};Object.assign(G.player,{x:a.x+30,y:a.y});
G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);G.veteranStep(1);
assert.equal(a.offscreen,0);
Object.assign(G.player,distant);G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);
G.veteranStep(11);assert.equal(G.veteran.active,a);G.veteranStep(1.1);assert.equal(G.veteran.active,null);assert.equal(G.veteran.encounters,1);
assert(!G.agentPhysics.bodies.has(a));
console.log('OK | materialização fora da visão, marcha real, seguimento, diálogo com escolha por toque/teclado e cancelamento, portabilidade, viagem global, legado e saída após 12s.');

// Vau REAL da região gerada: a arte acima da linha da água não muda, abaixo fica azulada.
const W=G.world,ford=W.waterKind.findIndex(k=>k===WATER_KIND.FORD);assert(ford>=0,'seed deve ter um vau');
const x=(ford%W.W)*TILE+16,y=Math.floor(ford/W.W)*TILE+16;
Object.assign(a,{x,y,dir:'down',moving:false});
assert.equal(G.waterDepthAt(x,y),DEPTH.WAIST);assert(G.veteranTerrain(x,y));
const sea=W.waterKind.findIndex(k=>k===WATER_KIND.SEA);assert(!G.veteranTerrain((sea%W.W)*TILE+16,Math.floor(sea/W.W)*TILE+16));
function painted(wet){const cv=document.createElement('canvas');cv.width=100;cv.height=100;const ctx=cv.getContext('2d');ctx.translate(50-x,80-y);const depth=G.waterDepthAt;try{if(!wet)G.waterDepthAt=()=>0;G.veteranDraw(ctx,a);}finally{G.waterDepthAt=depth;}return ctx.getImageData(0,0,100,100).data;}
const dry=painted(false),wet=painted(true);let unchanged=0,blue=0;
for(let py=17;py<78;py++)for(let px=30;px<70;px++){const i=(py*100+px)*4;if(dry[i+3]<200)continue;
 if(py<54&&dry[i]===wet[i]&&dry[i+1]===wet[i+1]&&dry[i+2]===wet[i+2])unchanged++;
 if(py>57&&wet[i+2]>dry[i+2]+15)blue++;
}
assert(unchanged>100&&blue>30,'parte seca preservada e pernas submersas: '+unchanged+'/'+blue);
// Resolver oferta real de presente pelo consumidor do motor, incluindo inventário e save.
G.veteran=newVeteranState();
const giftScene=VETERAN_DIALOGUE_BY_ID['gift-neutral'],choice=giftScene.choices[0],day=veteranDay(G.clock.minutes);
Object.assign(a,start,{talked:false,dialogueId:giftScene.id,mode:'explore',route:[],pause:0,seq:0,dir:'down',heading:0});
G.veteran.active=a;let expected=null;
for(let id=2;id<200;id++){G.veteran.encounters=id;const q=planVeteranResolution(G.veteran,G.regionAtlas.rootCode,choice,day,G.world.code,G.veteranDialogueContext(a),G.items);if(q.gift){expected=q;break;}}
assert(expected?.gift);const k=expected.gift.item,before=G.items[k]||0;
assert.equal(G.veteranResolve(a,giftScene,choice),expected.reply);
assert.equal(G.items[k],before+expected.gift.qty);assert.equal(G.veteran.relationship.giftCount,1);assert(G.skills.journal.includes('viajante_encontro'));assert(!G.veteranResolve(a,giftScene,choice));
assert.equal(G.items[k],before+expected.gift.qty);assert(validateSave(JSON.parse(JSON.stringify(G.serialize()))).ok);
console.log('OK | vau de verdade com pixels submersos, oferta determinística, item no inventário e resolução única.');
