// Presentation only. This controller never changes position, time, HP or save.
import {drawProloguePose,validPrologueAtlas} from '../data/prologueSprites.js';
const FRAME_TIME=.16;
export class RestPose {
 constructor(){this.cancel();}
 get active(){return this.phase!=='stand';}
 get seated(){return this.phase==='sit';}
 start(flip=false){if(this.active)return false;this.flip=!!flip;this.frame=6;this.elapsed=0;this.phase='lower';return true;}
 rise(){if(!this.active||this.phase==='rise')return false;this.phase='rise';this.elapsed=0;return true;}
 cancel(){this.phase='stand';this.frame=6;this.elapsed=0;this.flip=false;}
 step(dt){
  if(!this.active||this.seated||!Number.isFinite(dt)||dt<=0)return;
  this.elapsed+=dt;
  while(this.elapsed>=FRAME_TIME&&this.active&&!this.seated){
   this.elapsed-=FRAME_TIME;
   if(this.phase==='lower'){this.frame--;if(this.frame<=3){this.frame=3;this.phase='sit';this.elapsed=0;}}
   else {this.frame++;if(this.frame>=6)this.cancel();}
  }
 }
 draw(ctx,atlas,x,y){return this.active&&validPrologueAtlas(atlas)&&drawProloguePose(ctx,atlas,this.frame,x,y,this.flip);}
}
