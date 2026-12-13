import {VITALS} from '../systems/vitals.js';
import {oysterDepleted} from './estuary.js';
// Ponte da maré com a sessão e camada visual: só percorre os tiles visíveis.
import {TILE as T,TERRAIN as TR} from '../world/constants.js';
import {TideField,tideForecast} from '../world/tides.js';
import {blobIndex,drawBlob} from '../engine/autotile.js';
export class TideMixin {
 initTide(root){this.tide=new TideField(this.world,root,this.clock.minutes);this.fauna.tide=this.tide;this.boat.tidalWater=(x,y,potential)=>{const i=this.tide.index(x,y);return this.tide.active&&(potential?this.tide.tier[i]===1:this.tide.depth(i)>=2);};this.boat.channelFactorAt=(x,y)=>{const i=this.tide.index(x,y);return this.tide.depth(i)>=2?.78:this.world.brackish?.[i]&&this.depth?.[i]<=2?.90:1;};this.fauna.oysterDepleted=e=>oysterDepleted(this,e);}
 tideDepthAt(x,y){return !this.cave&&!this.harborWalkable?.(x,y-1)?this.tide?.depth(this.tide.index(x,y-1))||0:0;}
 tideRisk(x,y){return !this.cave&&!this.harborWalkable?.(x,y)&&!!this.tide?.potential(this.tide.index(x,y));}
 tideMudAt(x,y){const raw=this.cave||this.boat.sailing||this.harborWalkable?.(x,y-1)?1:this.tide?.mud(this.tide.index(x,y-1))??1;
  const feet=this.equip?.feet,mult=feet&&this.items?.[feet]>0?VITALS.EQUIP[feet]?.mud??1:1;
  return 1-(1-raw)*mult*(this.vitals?.legend?.mud??1);}
 tideNearby(){if(this.cave||!this.tide?.active)return false;const p=this.player,w=this.world,tx=Math.floor(p.x/T),ty=Math.floor((p.y-1)/T);
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const x=tx+dx,y=ty+dy;if(x>=0&&y>=0&&x<w.W&&y<w.H&&(w.mangrove[y*w.W+x]||w.brackish[y*w.W+x]))return true;}return false;}
 tideHud(){return this.tideNearby()?{...this.tide.info,next:tideForecast(this.tide.info)}:null;}
 tideStep(){const tide=this.tide;if(!tide?.active)return;
  const changed=tide.update(this.clock.minutes);
  if(changed){for(const a of this.fauna.animals){if(!a.companion)continue;a._nav=null;a._compTarget=null;a._compThink=0;a._tideTarget=null;a._water=null;}if(this.tideNearby()&&this.state&&!this.state.toast)this.toast('Maré '+tide.info.label.toLowerCase()+' · cuidado com a lama e os caminhos alagados.',3);}
 }
 drawTide(ctx,camX,camY,vw,vh){const f=this.tide,w=this.world;if(!f?.active||!f.info.stage||this.cave)return;
  if(this._tideDrawField!==f||this._tideDrawRevision!==f.revision){this._tideDrawField=f;this._tideDrawRevision=f.revision;this._tideDrawCache=new Map();}
  const wet=(x,y)=>x>=0&&y>=0&&x<w.W&&y<w.H&&(w.terrain[y*w.W+x]===TR.WATER||f.flooded(y*w.W+x));
  const minX=Math.max(0,Math.floor(camX/T)),minY=Math.max(0,Math.floor(camY/T)),maxX=Math.min(w.W-1,Math.floor((camX+vw)/T)),maxY=Math.min(w.H-1,Math.floor((camY+vh)/T));
  const sheet=this.assets.sand_water_brackish?.[4]||this.assets.sand_water;
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
   const i=y*w.W+x;if(!f.potential(i)&&!w.brackish[i])continue;
   let tile=this._tideDrawCache.get(i);
   if(tile===undefined){tile=f.flooded(i)||(w.brackish[i]&&f.neighbors(i).some(j=>f.flooded(j)))?blobIndex(wet,x,y):-1;this._tideDrawCache.set(i,tile);}
   if(tile<0)continue;const px=x*T,py=y*T;
   drawBlob(ctx,sheet,tile,px,py,T);
   // Reflexos discretos sobre a lâmina salobra.
   if((x+y)%3===0){const phase=(Math.floor(this.time*3)+x*7+y*3)%12;ctx.fillStyle='rgba(205,221,187,.36)';ctx.fillRect(px+8+phase,py+17,6,1);}
  }
 }
}
