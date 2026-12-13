import {findCamp,campEntities,drawCamp,campGeometry,campSnapshot,campInside,campWantsShelter,findCampFire,CAMP_RULES} from '../systems/veteranCamp.js';
import {VETERAN_CATS} from '../data/veteranCompanions.js';
import {CAT_LESSON_TEXT,CAT_LESSON_ID,rememberCat,petCat,catLessonContext,learnCatLesson} from '../systems/veteranCatLessons.js';
import {EVA_ID,DOLLY_ID,MARVEL_ID,MARVIN_ID,validCompanionSheet} from '../data/veteranCompanions.js';
import {companionComposition,catGroupAvailable,catSnapshot,catDry,catGroundEscape,restoreVeteranCats,spawnVeteranCats,registerVeteranCats,removeVeteranCats,stepVeteranCats,catNeedsRegroup,recoverDisconnectedCats,catEntities,drawVeteranCat} from '../systems/veteranCompanions.js';
import {discoveryReady,planVeteranDiscovery} from '../systems/veteranDiscoveries.js';
import {locateVeteranTreasure} from './discoveries.js';
import {makeRelationshipSignal,stepRelationshipSignal,drawRelationshipSignal} from '../ui/relationshipSignal.js';
import {newVeteranRelationship,veteranRelationshipContext,planVeteranResolution,veteranRelation} from '../systems/veteranRelationship.js';
import {DEPTH} from '../world/depth.js';
import {VETERAN_DIALOGUE_BY_ID} from '../data/veteranDialogues.js';
import {selectVeteranDialogue,recordVeteranChoice} from '../systems/veteranDialogues.js';
import {CONFIG} from '../core/config.js';
import {TERRAIN,WATER_KIND,TILE,BIOME,ZONE} from '../world/constants.js';
import {streamSeed} from '../world/seed.js';
import {lineOfSight} from '../engine/perception.js';
import {NPC_BODY,easedNpcPace} from '../systems/npcPace.js';
import {VETERAN_SPRITES,veteranDirection,veteranFrame,validVeteranSheet} from '../data/veteranSprites.js';
import {VETERAN_ID,VETERAN_RULES,newVeteranState,validVeteranState,veteranDay,evaluateVeteranDay,endVeteran,veteranVisible,veteranObserved} from '../systems/veteran.js';
const {FOOT_W:w,FOOT_H:h}=CONFIG.PLAYER;
const TAU=Math.PI*2;
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const at=(p,a,r)=>({x:Math.round(p.x+Math.cos(a)*r),y:Math.round(p.y+Math.sin(a)*r)});
const dangerSpecies=new Set(['onca','sucuarana','jiboia','cascavel','escorpiao']);
const vegetation=/^(tree_|bush_|rock_|banana|coconut|coqueiro|mangue|araucaria|cacto|palmeira|capim)/;
const cover=/^(tree_(?!stump|seedling|sapling)|araucaria|mangue|coqueiro|palmeira)/;
const norm=a=>Math.atan2(Math.sin(a),Math.cos(a));
export class VeteranMixin{
 initVeteran(save){
  const raw=save?.veteran;
  this.veteran=raw&&validVeteranState(raw,this.world.W*TILE,this.world.code,this.clock.minutes)?JSON.parse(JSON.stringify(raw)):newVeteranState();
  this.veteran.dialogueHistory??=[];this.veteran.dialogueSeen??=[...new Set(this.veteran.dialogueHistory.map(r=>r.dialogue))];this.veteran.discoveries??=[];this.veteran.relationship??=newVeteranRelationship();this.veteran.catMemory??={};this.veteran.lessons??={};
  if(this.veteran.lessons.catFamiliarity)this.skills.mark(CAT_LESSON_ID);
  else this.skills.journal=this.skills.journal.filter(id=>id!==CAT_LESSON_ID);
  const a=this.veteran.active;
  if(a&&(a.fingerprint!==this.fingerprint||(!this.cave&&(!this.veteranTerrain(a.x,a.y,true)||!this.agentPhysics.free(a,a.x,a.y,w,h,null,false)))))endVeteran(this.veteran,veteranDay(this.clock.minutes));
  if(this.veteran.active){
   this.veteran.active.id=VETERAN_ID;this.veteran.active.companions??=[];
   if(!restoreVeteranCats(this,this.veteran.active))endVeteran(this.veteran,veteranDay(this.clock.minutes));
  }
  this._veteranCamp=null;this._campRain=0;this._campDry=0;this._campRetry=0;
  const savedCamp=this.veteran.active?.camp;
  if(savedCamp&&this.assets.veteranCampBase&&this.assets.veteranCampRoof&&this.assets.veteranCampClosedRoof){
   const c={...campGeometry(savedCamp.x,savedCamp.y),...savedCamp,owner:this.veteran.active,elapsed:0};
   if(this.cave||this.veteranCampSafe(c,false)){if(c.fire&&(!this.clock.isNight||this.weather.raining||!catDry(this,c.fire.x,c.fire.y)))c.fire=null;this._veteranCamp=c;}
  }
  if(this.veteran.active)delete this.veteran.active.camp;
  this._veteranWait=0;this._veteranSpawnTry=0;this._veteranForced=false;
 }
 veteranSnapshot(){
  const s=this.veteran,a=s.active;
  return {...s,active:a?{x:a.x,y:a.y,code:a.code,fingerprint:a.fingerprint,dir:a.dir,heading:a.heading,seq:a.seq,talked:a.talked,...(a.dialogueId?{dialogueId:a.dialogueId}:{}),pause:a.pause,mode:a.mode,...(this._veteranCamp?.owner===a?{camp:campSnapshot(this._veteranCamp)}:{}),companions:(a.companions||[]).map(catSnapshot),route:a.route.map(p=>({x:p.x,y:p.y}))}:null};
 }
 veteranView(){return {x:this.camera.x,y:this.camera.y,w:this.renderer.width,h:this.renderer.height};}
 veteranLandPlayer(){return !this.cave&&!this.boat.sailing&&!this.player.swimming&&!this.wreck&&!this.sleeping&&this.world.W===400;}
 veteranTerrain(x,y,allowWet=false){
  const W=this.world,tx=Math.floor(x/TILE),ty=Math.floor((y-1)/TILE);
  if(tx<0||ty<0||tx>=W.W||ty>=W.H)return false;
  const i=ty*W.W+tx;
  if(W.terrain[i]===TERRAIN.WATER&&W.waterKind?.[i]!==WATER_KIND.FORD&&!this.harborWalkable(x,y-1))return false;
  if(!allowWet&&(this.tideDepthAt?.(x,y)>0||(this.river?.flooded&&this.ringSet?.has(i))))return false;
  return true;
 }
 veteranFree(a,p,wet=false,dynamic=true){return this.agentPhysics.free(a,p.x,p.y,w,h,(x,y)=>this.veteranTerrain(x,y,wet),dynamic);}
 veteranTravelTerrain(a,x,y,wet=false){return a.companions?.length?(catDry(this,x,y)||wet&&catGroundEscape(this,x,y)):this.veteranTerrain(x,y,wet);}
 veteranRand(a,label){return streamSeed(this.regionAtlas.rootCode||this.world.code,`veteran:${this.veteran.encounters}:${a.seq}:${label}`)/4294967296;}
 veteranPrepare(dt){
  if(this.cave||!validVeteranSheet(this.assets.veteranWalk))return;
  const a=this.veteran.active;
  if(this._veteranCamp?.owner!==a)this.veteranPackCamp();
  if(a){ // never relocate a resident visibly; collision changes can temporarily leave him boxed in.
   this.agentPhysics.set(a,w,h,'npc');registerVeteranCats(this,a);
   if(this._veteranCamp?.owner===a){const c=this._veteranCamp;if(!['approach','setup'].includes(c.phase))this.agentPhysics.set(c,c.body.w,c.body.h,'veteran-camp');}
   return;
  }
  if(!dt||!this.veteranLandPlayer()||!validVeteranSheet(this.assets.veteranWalk))return;
  const day=veteranDay(this.clock.minutes);
  if(this.veteran.pendingDay!==null&&this.veteran.pendingDay!==day)this.veteran.pendingDay=null;
  if(!this._veteranForced&&this.clock.isNight)return;
  evaluateVeteranDay(this.veteran,this.regionAtlas.rootCode||this.world.code,day);
  if(!this._veteranForced&&this.veteran.pendingDay!==day)return;
  this._veteranWait=Math.max(0,this._veteranWait-dt);if(this._veteranWait>0)return;
  this._veteranWait=5;
  const ids=companionComposition(this.regionAtlas.rootCode||this.world.code,this.veteran.encounters+1,Object.fromEntries(Object.keys(VETERAN_CATS).map(id=>[id,validCompanionSheet(this.assets.veteranCats?.[id],id)])));
  const route=this.veteranSpawnRoute(day,this._veteranSpawnTry++,!!ids.length);
  if(!route)return;
  const pos=route.pop(),heading=angle(pos,route[route.length-1]);
  const b={id:VETERAN_ID,...pos,code:this.world.code,fingerprint:this.fingerprint,dir:veteranDirection(Math.cos(heading),Math.sin(heading)),heading,seq:0,talked:false,pause:0,mode:'explore',route:route.reverse(),moving:false,stepAcc:0,offscreen:0};
  const view=this.veteranView(),future={...view,...this.camera.target(...this.camTarget(),view.w,view.h)};
  b.companions=spawnVeteranCats(this,ids,b,heading,q=>veteranObserved(q,view,this.player)||veteranObserved(q,future,this.player));
  if(!b.companions)return;
  // The complete trace from near the player to the spawn was checked for land AND foot clearance.
  this.veteran.active=b;this.veteran.encounters++;this.veteran.pendingDay=null;
  this.veteran.nextEligibleDay=Math.max(this.veteran.nextEligibleDay,day+VETERAN_RULES.cooldown);
  this._veteranForced=false;this.agentPhysics.set(b,w,h,'npc');registerVeteranCats(this,b);
 }
 veteranSpawnRoute(day,attempt,withCat=false){
  const p=this.player,view=this.veteranView(),nav=this.agentNav,valid=(x,y)=>withCat?catDry(this,x,y):this.veteranTerrain(x,y);
  if(!valid(p.x,p.y)||!this.veteranFree(null,p,false,false))return null;
  const seed=streamSeed(this.world.code,`veteran:spawn:${day}:${attempt}`)/4294967296*TAU;
  // Four bounded outward traces (no flood fill). Each step must be walk-connected.
  // Two checks: actual camera and a conservative camera centered on the player.
  const target=this.camera.target(...this.camTarget(),view.w,view.h),future={...view,...target};
  for(let k=0;k<4;k++){
   let a=seed+k*TAU/4,cur={x:p.x,y:p.y};const points=[];
   for(let i=0;i<30;i++){
    let next=null;
    for(const turn of [0,.45,-.45,.9,-.9,1.5,-1.5]){
     const q=at(cur,a+turn,48);
     if(d(q,p)<d(cur,p)+12||!nav.segment(null,cur,q,w,h,valid))continue;
     next=q;break;
    }
    if(!next)break;
    cur=next;points.push(cur);
    if(points.length>=4&&!veteranObserved(cur,view,p)&&!veteranObserved(cur,future,p)&&this.veteranFree(null,cur)){
     // Avoid immediate danger at spawn and preserve at least one waypoint away from player.
     if(this.veteranThreat(cur))break;
     return points;
    }
   }
  }
  return null;
 }
 veteranThreat(a){
  const r=120;
  return [...this.agentPhysics.query({x:a.x-r,y:a.y-r,w:r*2,h:r*2})].map(b=>b.agent)
   .filter(q=>dangerSpecies.has(q.species)&&d(a,q)<r&&lineOfSight(this.collision,a.x,a.y-8,q.x,q.y-2)).sort((x,y)=>d(a,x)-d(a,y))[0]||null;
 }
 veteranInspect(a,shelter=false){
  const r=shelter?190:160,regex=shelter?cover:vegetation;
  const objects=this.index.near(a.x-r,a.y-r,a.x+r,a.y+r,[]).filter(o=>regex.test(o.type)&&d(a,o)<r&&o.id!==a._lastObject);
  objects.sort((x,y)=>d(a,x)-d(a,y));
  for(const o of objects.slice(0,8)){
   for(const turn of [0,.8,-.8,1.6,-1.6,Math.PI]){
    const q=at(o,angle(o,a)+turn,shelter?30:38);
    if(d(q,a)<12||!this.veteranTravelTerrain(a,q.x,q.y)||!this.veteranFree(a,q))continue;
    if(!this.agentNav.segment(a,a,q,w,h,(x,y)=>this.veteranTravelTerrain(a,x,y)))continue;
    a._lastObject=o.id;a._look={x:o.x,y:o.y};a.mode=shelter?'shelter':'inspect';a.route=[q];return true;
   }
  }
  return false;
 }
 veteranExplore(a){
  a.seq++;
  // Persistent heading with occasional turns; targets are relative to him, not to the player.
  const turn=(this.veteranRand(a,'turn')-.5)*1.7;
  const base=norm(a.heading+turn);
  for(const direct of [true,false])for(const r of [320,200,112,56]){
   for(const off of [0,.65,-.65,1.3,-1.3,2.1,-2.1,Math.PI]){
    const heading=norm(base+off),q=at(a,heading,r);
    if(!this.veteranTravelTerrain(a,q.x,q.y)||!this.veteranFree(a,q,false,false))continue;
    if(direct&&!this.agentNav.segment(a,a,q,w,h,(x,y)=>this.veteranTravelTerrain(a,x,y)))continue;
    // The incremental planner may route around trees; never cross water or teleport.
    a.heading=heading;a.route=[q];a.mode='explore';a._goalTime=0;return true;
   }
  }
  a.pause=2;a.mode='rest';return false;
 }
 veteranStep(dt){
  const a=this.veteran.active;if(!a||this.cave||!dt||!validVeteranSheet(this.assets.veteranWalk))return;
  stepRelationshipSignal(a,dt);
  const view=this.veteranView(),p=this.player,ideal={...view,...this.camera.target(...this.camTarget(),view.w,view.h)};
  this._campRain=this.weather.raining?this._campRain+dt:0;
  this._campDry=this.weather.raining?0:this._campDry+dt;
  this._campRetry=Math.max(0,this._campRetry-dt);
  const wanted=campWantsShelter(this.clock.hour,this._campRain,this.fires.heavyRain(this.weather.now));
  if(!this._veteranCamp&&wanted&&!this._campRetry&&a.mode!=='avoid'&&!this.veteranThreat(a)){
   this._campRetry=CAMP_RULES.retrySeconds;this.veteranDeployCamp(false);
  }
  if(this._veteranCamp?.owner===a&&this.veteranCampStep(a,dt,wanted,view,ideal))return;
  stepVeteranCats(this,a,dt);
  for(const c of this.veteranVisibleCats(80))rememberCat(this.veteran,c.id);
  const observed=q=>veteranObserved(q,view,p)||veteranObserved(q,ideal,p);
  recoverDisconnectedCats(this,a,dt,observed);
  if([a,...(a.companions||[])].some(observed)||this.veteranCampEntities(view).length)a.offscreen=0;
  else a.offscreen=(a.offscreen||0)+dt;
  if(a.offscreen>=VETERAN_RULES.departureSeconds){this.veteranPackCamp();removeVeteranCats(this,a);this.agentPhysics.remove(a);this.agentPhysics.unreserve(a);endVeteran(this.veteran,veteranDay(this.clock.minutes));return;}
  // Safety response: keep a stable retreat goal for several seconds, not twitch every frame.
  a._threatCheck=(a._threatCheck||0)-dt;
  if(a._threatCheck<=0){
   a._threatCheck=.8;const threat=this.veteranThreat(a);
   if(threat&&a.mode!=='avoid'){
    for(const off of [0,.5,-.5,1,-1,1.6,-1.6]){
     const q=at(a,angle(threat,a)+off,100);
     if(this.veteranTravelTerrain(a,q.x,q.y)&&this.veteranFree(a,q)&&this.agentNav.segment(a,a,q,w,h,(x,y)=>this.veteranTravelTerrain(a,x,y))){
      a.mode='avoid';a.route=[q];a.pause=0;a._goalTime=0;break;
     }
    }
   }
  }
  a.moving=false;
  // Não abandona a filhote quando ela demora a contornar um obstáculo.
  const separated=catNeedsRegroup(this,a);
  if(separated&&a.mode!=='avoid'){
   a._regroupTime=(a._regroupTime||0)+dt;
   if(a._regroupTime<4&&!a._regrouping)return;
   if(!a._regrouping||!a.route.length){
    const q=this.agentPhysics.findFree(a,separated.x,separated.y,w,h,(x,y)=>this.veteranTravelTerrain(a,x,y),64);
    if(q){a.route=[q];a.pause=0;a.mode='explore';a._goalTime=0;a._regrouping=true;}
   }
   a._regroupTime=0;
  }else {a._regroupTime=0;a._regrouping=false;}
  if(a.pause>0){a.pause=Math.max(0,a.pause-dt);return;}
  if(!a.route.length){
   a.seq++;
   const rain=this.weather.raining;
   if(rain&&a.mode!=='shelter'&&this.veteranInspect(a,true)){}
   else if(this.veteranRand(a,'inspect')<.34&&this.veteranInspect(a)){}
   else if(this.veteranRand(a,'rest')<.15){a.mode='rest';a.pause=2+this.veteranRand(a,'duration')*4;return;}
   else this.veteranExplore(a);
  }
  const q=a.route[0];if(!q)return;
  // If a tide rose under his feet he can leave it, but not enter a new wet tile.
  const startWet=!this.veteranTerrain(a.x,a.y)||a.companions?.length&&!catDry(this,a.x,a.y),valid=(x,y)=>this.veteranTravelTerrain(a,x,y,startWet);
  if(!this.veteranTravelTerrain(a,q.x,q.y)||!this.veteranFree(a,q,false,false)){a.route=[];a._nav=null;return;}
  const ox=a.x,oy=a.y,depth=this.waterDepthAt(a.x,a.y),slow=depth>=DEPTH.WAIST?CONFIG.PLAYER.WADE_MULT:depth===DEPTH.LEGS?CONFIG.PLAYER.SHALLOW_MULT:1,pace=(a.mode==='avoid'?56:a.mode==='inspect'?22:VETERAN_RULES.pace)*slow;
  a._pace=easedNpcPace(a._pace,pace,d(a,q),dt);
  this.agentNav.move(a,q,a._pace,dt,w,h,valid);
  const dx=a.x-ox,dy=a.y-oy,moved=Math.hypot(dx,dy);
  if(moved>.08){a.moving=true;a.dir=veteranDirection(dx,dy,a.dir);a._dx=dx;a._dy=dy;a.stepAcc=(a.stepAcc||0)+moved;}
  a._goalTime=(a._goalTime||0)+dt;
  a._noProgress=moved>.08?0:(a._noProgress||0)+dt;
  if(d(a,q)<2){
   a.route.shift();a._goalTime=0;a._noProgress=0;
   if(!a.route.length){
    if(a._look&&['inspect','shelter'].includes(a.mode)){a.dir=veteranDirection(a._look.x-a.x,a._look.y-a.y,a.dir);a._look=null;}
    a.pause=a.mode==='shelter'?12:a.mode==='inspect'?3+this.veteranRand(a,'look')*3:1;
   }
  }else if(a._noProgress>8||a._goalTime>32){a.route=[];a._nav=null;a._avoid=null;a._goalTime=0;a._noProgress=0;a.heading=norm(a.heading+1.7);a.pause=.6;}
 }
 veteranVisibleCats(range=30){
  const p=this.player;if(!this.veteranLandPlayer()||p.wading||p.inWater)return [];
  const cats=this.veteran.active?.companions||[];if(!catGroupAvailable(this,cats.map(c=>c.id)))return [];return cats.filter(c=>!(this._veteranCamp&&!['approach','setup'].includes(this._veteranCamp.phase)&&campInside(this._veteranCamp,c))&&d(c,p)<=range&&lineOfSight(this.collision,p.x,p.y-5,c.x,c.y-3)).sort((a,b)=>d(a,p)-d(b,p));
 }
 veteranCatName(c){return VETERAN_CATS[c.id]?.name||'Gato';}
 veteranCatNear(){return this.veteranVisibleCats(32)[0]||null;}
 veteranCatCalm(c){return this.veteranVisibleCats(32).includes(c)&&!this.player.running&&!this.player.swing&&!this.player.moving&&!this.veteranThreat(c)&&!(c._fear>0)&&c.mode!=='avoid';}
 veteranCatInteract(c){
  if(!this.veteranVisibleCats(32).includes(c))return false;
  const spec=VETERAN_CATS[c.id],name=spec.name;
  const available=()=>this.veteranVisibleCats(32).includes(c);
  const note=()=>rememberCat(this.veteran,c.id);
  this.menu.show(name,[
   {label:'Observar',run:()=>{if(!available())return;note();this.dialog.show(name,spec.description);}},
   {label:'Chamar suavemente',run:()=>{if(!available())return;note();if(spec.petChance===0||!this.veteranCatCalm(c)){this.toast(name+' prefere manter distância agora.',2);return;}c.dir=veteranDirection(this.player.x-c.x,this.player.y-c.y,c.dir);c._target=null;c._hold=1.8;c.mode='wait';c.pose='look';c.moving=false;this.toast(name+' olhou na sua direção.',2);}},
   {label:'Oferecer carinho',hint:spec.petChance===0?'Prefere não ser tocado':d(c,this.player)>22?'Aproxime-se com calma':'',disabled:spec.petChance===0||d(c,this.player)>22,run:()=>{if(!available()||spec.petChance===0||d(c,this.player)>22)return;const r=note();if(!this.veteranCatCalm(c)){this.toast(name+' não está à vontade. Dê espaço.',2);return;}if(r.lastPet!==this.veteran.encounters&&r.petCount===0&&this.veteranRand(c,'cat-pet')<1-spec.petChance){c._hold=.5;this.toast(name+' preferiu ficar no seu canto.',2);return;}petCat(this.veteran,c.id);c._target=null;c._hold=2.2;c.mode='wait';c.pose='sit';c.moving=false;this.toast(name+' aceitou o carinho.',2);}},
   {label:'Deixar em paz',run:()=>{}}
  ]);this.menu.kind='companion';return true;
 }
 veteranDeployCamp(manual=true){
  const a=this.veteran.active;
  if(!a||this.cave||this._veteranCamp||!this.assets.veteranCampBase||!this.assets.veteranCampRoof)return false;
  const dry=(x,y)=>catDry(this,x,y);
  const c=findCamp(a,{dry,free:(x,y,W,H)=>this.agentPhysics.free(null,x,y,W,H,dry,true),reachable:q=>this.agentNav.segment(a,a,q,w,h,dry),threat:q=>this.veteranThreat(q)});
  if(!c||!this.assets.veteranCampClosedRoof)return false;
  Object.assign(c,{owner:a,phase:manual?'enter':'approach',index:0,leg:'gate',manual,elapsed:0,fire:null});this._veteranCamp=c;
  if(manual)this.agentPhysics.set(c,c.body.w,c.body.h,'veteran-camp');
  a.route=[];a.pause=0;a.mode='shelter';a._nav=null;a._goalTime=0;a._noProgress=0;
  for(const cat of a.companions||[]){cat._target=null;cat._nav=null;cat._hold=0;}
  return true;
 }
 veteranPackCamp(){
  const c=this._veteranCamp;if(!c)return false;
  this.agentPhysics.remove(c);this.agentPhysics.unreserve(c);this._veteranCamp=null;this._campRetry=CAMP_RULES.retrySeconds;
  if(c.owner){c.owner.route=[];c.owner.pause=0;c.owner._nav=null;c.owner.mode='explore';for(const cat of c.owner.companions||[]){cat._nav=null;cat._target=null;cat._think=0;}}return true;
 }
 veteranCampSafe(c,threat=true){
  if(threat&&([c,c.entrance,c.owner,...(c.owner?.companions||[])].some(q=>q&&this.veteranThreat(q))))return false;
  for(let dx=-40;dx<=40;dx+=20)for(let dy=-40;dy<=16;dy+=14)if(!catDry(this,c.x+dx,c.y+dy))return false;
  return this.agentPhysics.free(c,c.x,c.y,c.body.w,c.body.h,null,false);
 }
 veteranCampFireSafe(p){
  if(!catDry(this,p.x,p.y)||!this.agentPhysics.free(null,p.x,p.y,36,24,null,true)||this.veteranThreat(p))return false;
  return !this.index.near(p.x-34,p.y-34,p.x+34,p.y+34,[]).some(o=>vegetation.test(o.type)&&d(o,p)<34);
 }
 veteranCampStep(a,dt,wanted,view,ideal){
  const c=this._veteranCamp,actors=[a,...(a.companions||[])];
  if(!this.veteranCampSafe(c)){this.veteranPackCamp();return false;}
  const observed=q=>veteranObserved(q,view,this.player)||veteranObserved(q,ideal,this.player);
  // Temporary camp remains associated with the same encounter, not a spawned world object.
  if(actors.some(observed)||this.veteranCampEntities(view).length)a.offscreen=0;
  else a.offscreen=(a.offscreen||0)+dt;
  if(a.offscreen>=VETERAN_RULES.departureSeconds){this.veteranPackCamp();removeVeteranCats(this,a);this.agentPhysics.remove(a);this.agentPhysics.unreserve(a);endVeteran(this.veteran,veteranDay(this.clock.minutes));return true;}
  for(const q of actors)q.moving=false;
  c.elapsed=(c.elapsed||0)+dt;
  const clearNight=this.clock.isNight&&!this.weather.raining&&(this.weather.now?.windStrength||0)<.65;
  if(!clearNight||c.phase!=='rest'||c.fire&&!catDry(this,c.fire.x,c.fire.y))c.fire=null;
  if(!c.manual&&!wanted&&this._campDry>=CAMP_RULES.drySeconds&&c.phase!=='exit'&&c.phase!=='pack'){
   if(['approach','setup'].includes(c.phase)){this.veteranPackCamp();return false;}
   c.phase='exit';c.closed=false;c.index=0;c.leg='slot';c.elapsed=0;c.fire=null;
  }
  if(c.phase==='approach'){
   if(c.elapsed>CAMP_RULES.moveTimeout){this.veteranPackCamp();return false;}
   const old={x:a.x,y:a.y};this.agentNav.move(a,c.entrance,24,dt,w,h,(x,y)=>catDry(this,x,y));
   const dx=a.x-old.x,dy=a.y-old.y,moved=Math.hypot(dx,dy);a.moving=moved>.03;
   if(a.moving){a.dir=veteranDirection(dx,dy,a.dir);a.stepAcc=(a.stepAcc||0)+moved;a._dx=dx;a._dy=dy;}
   stepVeteranCats(this,a,dt);
   if(d(a,c.entrance)<2.5){c.phase='setup';c.elapsed=0;a._nav=null;}
   return true;
  }
  if(c.phase==='setup'){
   if(c.elapsed<CAMP_RULES.setupSeconds)return true;
   if(!this.agentPhysics.free(null,c.x,c.y,c.body.w,c.body.h,null,true)){this.veteranPackCamp();return false;}
   c.phase='enter';c.index=0;c.leg='gate';c.elapsed=0;
   this.agentPhysics.set(c,c.body.w,c.body.h,'veteran-camp');return true;
  }
  if(c.phase==='rest'){
   if(!c.manual)c.closed=true;
   c.fireCheck=(c.fireCheck||0)-dt;
   if(clearNight&&c.fireCheck<=0){c.fireCheck=2;if(c.fire&&!this.veteranCampFireSafe(c.fire))c.fire=null;if(!c.fire)c.fire=findCampFire(c,p=>this.veteranCampFireSafe(p));}
   return true;
  }
  if(c.phase==='pack'){if(c.elapsed>=CAMP_RULES.packSeconds)this.veteranPackCamp();return true;}
  if(c.elapsed>CAMP_RULES.moveTimeout){this.veteranPackCamp();return false;}
  const entering=c.phase==='enter',idx=entering?c.index:actors.length-1-c.index;
  if(idx<0||idx>=actors.length){c.phase=entering?'rest':'pack';c.closed=entering;c.elapsed=0;return true;}
  const q=actors[idx],isOwner=q===a,spec=isOwner?null:VETERAN_CATS[q.id],foot=isOwner?[w,h]:spec.foot;
  // Gate lanes keep the cats and owner from blocking one another.
  const lane=idx===0?0:idx===1?-20:20;
  const gate={x:c.x+lane,y:c.y+20};
  const slot=c.slots[idx],target=entering?(c.leg==='gate'?gate:slot):(c.leg==='slot'?gate:{x:c.x+lane*2,y:c.y+44});
  const interior=entering?c.leg==='slot':c.leg==='slot';
  if(d(q,target)<2.5){
   q._nav=null;
   if(entering&&c.leg==='gate'){c.leg='slot';c.elapsed=0;}
   else if(!entering&&c.leg==='slot'){c.leg='gate';c.elapsed=0;}
   else {c.index++;c.leg=entering?'gate':'slot';c.elapsed=0;}
   return true;
  }
  // Only the moving resident can pass the tent body during the interior leg.
  // Re-register immediately; player, fauna and other NPCs remain blocked.
  const before={x:q.x,y:q.y};
  if(interior)this.agentPhysics.remove(c);
  try{this.agentNav.move(q,target,isOwner?24:spec.pace,dt,...foot,(x,y)=>catDry(this,x,y));}
  finally{if(interior)this.agentPhysics.set(c,c.body.w,c.body.h,'veteran-camp');}
  const dx=q.x-before.x,dy=q.y-before.y,moved=Math.hypot(dx,dy);
  if(moved>.03){q.moving=true;q.dir=veteranDirection(dx,dy,q.dir);q.stepAcc=(q.stepAcc||0)+moved;q._dx=dx;q._dy=dy;}
  if(!isOwner){q.mode='wait';q.pose=campInside(c,q)?'sleep':'look';}
  return true;
 }
 veteranCampEntities(view){const c=this._veteranCamp;if(this.cave||!c)return [];const e=campEntities(c,view);if(c.fire&&c.fire.x>=view.x-40&&c.fire.x<=view.x+view.w+40&&c.fire.y>=view.y-40&&c.fire.y<=view.y+view.h+40)e.push({veteranCamp:c,layer:'fire',sortY:c.fire.y});return e;}
 veteranCampDraw(ctx,c,layer){if(layer==='fire'){if(c.fire){const im=this.assets[this.fires.frame({...c.fire,lit:true},this.time)];if(im)ctx.drawImage(im,c.fire.x-17,c.fire.y-40,34,42);}return;}drawCamp(ctx,this.assets,c,layer);}
 veteranResumeOutside(){
  const a=this.veteran?.active;if(!a||this.cave)return;
  this.agentPhysics.collision=this.collision;this.agentPhysics.clear();
  if(!this.veteranTerrain(a.x,a.y,true)||!this.agentPhysics.free(a,a.x,a.y,w,h,null,false)||!restoreVeteranCats(this,a)){removeVeteranCats(this,a);endVeteran(this.veteran,veteranDay(this.clock.minutes));return;}
  a.offscreen=0;a._nav=null;for(const c of a.companions||[]){c._nav=null;c._target=null;}
 }
 veteranNear(){
  const a=this.veteran.active,p=this.player;
  return !(this._veteranCamp&&!['approach','setup'].includes(this._veteranCamp.phase)&&campInside(this._veteranCamp,a||{x:0,y:0}))&&this.veteranLandPlayer()&&validVeteranSheet(this.assets.veteranWalk)&&a&&d(a,p)<=40&&lineOfSight(this.collision,p.x,p.y-6,a.x,a.y-6)?a:null;
 }
 veteranDialogueContext(a){
  const W=this.world,i=Math.floor((a.y-1)/TILE)*W.W+Math.floor(a.x/TILE),b=W.biome?.[i],z=W.zone?.[i],v=this.vitals;
  const context={forest:b===BIOME.FOREST,dry:z===ZONE.CAATINGA||b===BIOME.CAATINGA,mangrove:z===ZONE.MANGUE||b===BIOME.MANGUE,cold:z===ZONE.FRIO||(b>=BIOME.COSTA_FRIA),coast:b===BIOME.BEACH||b===BIOME.COSTA_FRIA,
   rain:!!this.weather.raining,night:this.clock.isNight,clear:!this.weather.raining&&!this.clock.isNight,thirst:v.water<35,hunger:v.hunger<35,tired:v.energy<30,hurt:v.hp<v.maxHp*.65,poisoned:v.poison>5,constructionLevel:this.skills.level('construcao'),
   visited:Object.keys(this.regionAtlas.regions||{}).length>1,village:(this.villages||[]).some(v=>Math.hypot(v.x-a.x,v.y-a.y)<360)};
  const ready=!!this.caveList?.length&&discoveryReady(this.veteran,veteranDay(this.clock.minutes),this.veteran.relationship.affinity);
  context.discoveryReady=ready;context.discoveryTrusted=ready&&this.veteran.relationship.affinity>=60;
  context.boatBench=this.nearBoatBench(false);context.builtBoat=!!this.canoe?.built;
  const present=this.veteranVisibleCats(110);for(const c of present)rememberCat(this.veteran,c.id);
  return veteranRelationshipContext(this.veteran,veteranDay(this.clock.minutes),this.world.code,{...context,...catLessonContext(this.veteran,present.length>0),catPresent:present.some(c=>c.id===EVA_ID),catDollyPresent:present.some(c=>c.id===DOLLY_ID),catTwinsPresent:present.some(c=>c.id===MARVEL_ID)&&present.some(c=>c.id===MARVIN_ID)},this.items);
 }
 veteranTalk(a){
  if(!a||a!==this.veteranNear())return false;
  if(a.talked){this.toast('Ele está seguindo viagem.',1.8);return false;}
  const scene=a.dialogueId?VETERAN_DIALOGUE_BY_ID[a.dialogueId]:selectVeteranDialogue(this.veteran,this.regionAtlas.rootCode||this.world.code,this.veteranDialogueContext(a));
  if(!scene)return false;
  a.dialogueId=scene.id;a.moving=false;a._goalTime=0;a._noProgress=0;a._avoid=null;a.dir=veteranDirection(this.player.x-a.x,this.player.y-a.y,a.dir);a.route=[];a._nav=null;a.pause=1.5;a.mode='explore';
  this.dialog.showChoices('Viajante',scene,choice=>this.veteranResolve(a,scene,choice));
  return true;
 }
 veteranResolve(a,scene,choice){
  if(this.veteran.active!==a||a.talked||!scene.choices.includes(choice))return false;
  const day=veteranDay(this.clock.minutes),key=this.regionAtlas.rootCode||this.world.code;
  const context=this.veteranDialogueContext(a);
  const result=planVeteranResolution(this.veteran,key,choice,day,this.world.code,context,this.items);
  const plan=planVeteranDiscovery(this.veteran,key,choice,day,this.regionAtlas.active||'C',result.relationship.affinity,context,this.items);
  const discovery=plan?locateVeteranTreasure(this,a,plan):null;
  if(!recordVeteranChoice(this.veteran,a,scene,choice.id))return false;
  // Síncrono: escolha, relação e inventário são serializados juntos; não há callback tardio.
  this.veteran.relationship=result.relationship;
  this.mark?.('viajante_encontro');
  if(result.gift)this.give(result.gift.item,result.gift.qty);
  a._relationshipSignal=makeRelationshipSignal(result.relationship.affinity);
  if(learnCatLesson(this.veteran,scene,choice,context,day)){this.skills.mark(CAT_LESSON_ID);this.toast('Diário: Paciência felina — conhecimento aprendido.',3.5);return CAT_LESSON_TEXT+' Você aprendeu Paciência felina.';}
  if(choice.lesson)return 'Hoje não é um bom momento para falar disso. Podemos conversar outra vez.';
  if(discovery){
   this.veteran.discoveries.push(plan);this.caveSaved.discoveries.push(discovery);
   return 'Lembrei! '+discovery.hint+' Leve uma luz. Pode ficar com o que encontrar. A pista fica no seu diário.';
  }
  return result.reply+(choice.discovery?' Não consegui lembrar de um lugar confiável desta vez.':'');
 }
 veteranDraw(ctx,a){
  const im=this.assets.veteranWalk;if(!validVeteranSheet(im))return;
  const {width,height,anchorX,anchorY,shadowX}=NPC_BODY;
  const f=veteranFrame({dx:a._dx||0,dy:a._dy||0,previous:a.dir,moving:a.moving,stepAcc:a.stepAcc});
  // Stationary actor must keep the explicit facing, not the last displacement.
  const row=a.moving?f.row:VETERAN_SPRITES.rows[a.dir];
  const depth=this.waterDepthAt(a.x,a.y),px=Math.round(a.x-anchorX),py=Math.round(a.y-anchorY);
  if(depth>0){
   // Igual à apresentação do jogador: água só nos pixels do corpo; sem sombra no leito.
   const t=this._veteranWadeCanvas||(this._veteranWadeCanvas=document.createElement('canvas'));
   if(t.width!==width)t.width=width;if(t.height!==height)t.height=height;
   const g=t.getContext('2d');g.imageSmoothingEnabled=false;g.globalCompositeOperation='source-over';g.clearRect(0,0,width,height);
   g.drawImage(im,f.col*48,row*64,48,64,0,0,width,height);
   const line=anchorY-(depth===DEPTH.LEGS?CONFIG.PLAYER.LEGS_H:CONFIG.PLAYER.WAIST_H);
   g.globalCompositeOperation='source-atop';g.fillStyle='rgba(64,168,204,.72)';g.fillRect(0,line,width,height-line);
   g.fillStyle='rgba(230,248,252,.85)';g.fillRect(0,line,width,1);g.globalCompositeOperation='source-over';
   ctx.drawImage(t,px,py);
   ctx.save();ctx.lineWidth=1;
   for(let i=0;i<2;i++){const u=(this.time*1.4+i*.5)%1;ctx.strokeStyle='rgba(235,250,255,'+(.55*(1-u))+')';ctx.beginPath();ctx.ellipse(a.x,a.y-2,8+7*u,2.5+2.5*u,0,0,TAU);ctx.stroke();}
   ctx.restore();if(!this.dialog.isOpen)drawRelationshipSignal(ctx,a._relationshipSignal,a.x,py);return;
  }
  ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(a.x,a.y-2,shadowX,3.5,0,0,TAU);ctx.fill();
  ctx.drawImage(im,f.col*48,row*64,48,64,px,py,width,height);
  if(!this.dialog.isOpen)drawRelationshipSignal(ctx,a._relationshipSignal,a.x,py);
 }
 veteranCatEntities(view){return !this.cave?catEntities(this,view).filter(e=>!this._veteranCamp||['approach','setup'].includes(this._veteranCamp.phase)||!campInside(this._veteranCamp,e.veteranCat)):[];}
 veteranCatDraw(ctx,c){drawVeteranCat(this,ctx,c);}
 veteranEntity(view){const a=this.veteran.active;return !this.cave&&a&&(!this._veteranCamp||['approach','setup'].includes(this._veteranCamp.phase)||!campInside(this._veteranCamp,a))&&veteranVisible(a,view,8)?{veteran:a,sortY:a.y}:null;}
 veteranDebug(arg){
  const s=this.veteran,a=s.active,r=s.relationship;
  if(arg==='fechar'||arg==='abrir'){const c=this._veteranCamp;if(!c)return 'Nenhuma barraca montada.';if(arg==='fechar'&&(!this.assets.veteranCampClosedBase||!this.assets.veteranCampClosedRoof))return 'Arte fechada indisponível.';c.closed=arg==='fechar';return c.closed?'Barraca fechada.':'Barraca aberta.';}
  if(arg==='acampar')return this.veteranDeployCamp()?'Barraca experimental montada.':'Sem clareira segura ou viajante disponível.';
  if(arg==='recolher'){const c=this._veteranCamp;if(!c)return 'Nenhuma barraca montada.';if(['approach','setup'].includes(c.phase)){this.veteranPackCamp();return 'Barraca recolhida.';}c.phase='exit';c.closed=false;c.fire=null;c.index=0;c.leg='slot';c.elapsed=0;return 'Recolhimento iniciado.';}
  if(arg==='chamar'){if(!validVeteranSheet(this.assets.veteranWalk))return 'Atlas do viajante indisponível.';if(a)return 'O viajante já está presente.';if(!this.veteranLandPlayer())return 'Vá a terra firme (mundo 400×400).';this._veteranForced=true;this._veteranWait=0;return 'Busca de encontro experimental armada: surgirá fora de vista se houver caminho.';}
  if(arg==='cancelar'){this._veteranForced=false;return 'Busca de teste cancelada.';}
  return a?`Veterano: ${a.mode} · ${Math.round(a.x)},${Math.round(a.y)} · gatos ${(a.companions||[]).map(c=>c.id.split('_').at(-1)+':'+c.mode).join(', ')||'nenhum'} · encontro ${s.encounters} · fora ${(a.offscreen||0).toFixed(1)}s · relação ${veteranRelation(r.affinity)} (${r.affinity}) · presentes ${r.giftCount}`:`Veterano ausente · encontros ${s.encounters} · elegível dia ${s.nextEligibleDay} · ${this._veteranForced?'busca de teste':'agenda normal'} · relação ${veteranRelation(r.affinity)} (${r.affinity}) · presentes ${r.giftCount}`;
 }
}
