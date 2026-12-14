import {RestPose} from '../entities/restPose.js';
import {validPrologueAtlas} from '../data/prologueSprites.js';
const MOVE=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
export class RestMixin {
 get isResting(){return !!this.restPose?.active;}
 restBlocked(){
  const p=this.player;
  return !!(this.prologue||this.cave||this.boat.sailing||this.wreck||this.sleeping||this.fishing||this.placing||this.task||this.travelRequest||
    this.help.open||this.inventory.open||this.overview.open||this.menu.open||this.dialog.isOpen||this.terminal.open||this.cmd.open||p.swing||
    p.swimming||p.wading||p.inWater||this.vitals.dead||this.lanternOn()||this.torch?.left>0);
 }
 restGround(){
  const p=this.player;
  return validPrologueAtlas(this.assets.prologue?.[p.characterId])&&this.underCanopy(p.x,p.y)&&
    [-15,0,15].every(dx=>this.footFreeOnLand(p.x+dx,p.y));
 }
 restThreat(){
  const p=this.player;
  return !!this.fauna.animals.some(a=>!a._predated&&!a.sheltered&&!a._blockedSpawn&&
    (a.def?.ambush||a.def?.behavior==='bigcat'||a.species==='jiboia'||a.species==='sucuri'&&!a.young||a.species==='jacare'&&!a.young)&&
    Math.hypot(a.x-p.x,a.y-p.y)<Math.max(48,a.def?.ambush?.warn||0));
 }
 canRest(){return !this.restBlocked()&&this.restGround()&&!this.restThreat();}
 cancelRest(){if(this.isResting)this.restPose.cancel();}
 // Separate from stealth. Never changes the clock rate or disables damage.
 restInput(dt){
  const input=this.input,p=this.player,active=this.isResting,requested=input.wasPressed('KeyR');
  if(!active&&!requested)return false;
  if(this.restBlocked()||!this.restGround()||this.restThreat()){
   if(active)this.cancelRest();
   if(requested&&!this.restBlocked())this.toast('Procure chão seco e livre sob uma árvore, longe de perigos.',2);
   return false;
  }
  const moving=MOVE.some(k=>input.isDown(k));
  if(active){
   if(requested||moving||['Escape','KeyE','Space','Enter','KeyC'].some(k=>input.wasPressed(k)))this.restPose.rise();
   this.restPose.step(dt);
   // prevent a strike or accidental interaction in the same frame as getting up
   return true;
  }
  if(moving)return false;
  this.restPose??=new RestPose();
  p.setPosture('stand');p.moving=false;p.running=false;
  this.restPose.start(/left$/i.test(p.facing));return true;
 }
 drawRestPlayer(ctx){
  if(!this.isResting)return false;
  const p=this.player,atlas=this.assets.prologue?.[p.characterId];
  if(!validPrologueAtlas(atlas))return false;
  ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(p.x,p.y-2,13,3.5,0,0,Math.PI*2);ctx.fill();
  return this.restPose.draw(ctx,atlas,p.x,p.y);
 }
}
