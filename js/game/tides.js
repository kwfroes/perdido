import {VITALS} from '../systems/vitals.js';
import {oysterDepleted} from './estuary.js';
// Ponte da maré com a sessão e os renderizadores de água.
import {TILE as T} from '../world/constants.js';
import {TideField,tideForecast} from '../world/tides.js';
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
  if(changed){this.syncTideVisual();for(const a of this.fauna.animals){if(!a.companion)continue;a._nav=null;a._compTarget=null;a._compThink=0;a._tideTarget=null;a._water=null;}if(this.tideNearby()&&this.state&&!this.state.toast)this.toast('Maré '+tide.info.label.toLowerCase()+' · cuidado com a lama e os caminhos alagados.',3);}
 }
 // A maré compõe o mesmo contorno do mar, inclusive água animada e cheia.
 syncTideVisual(){
  for(const layer of [this.ground,this.water,this.floodGround,this.waterF])layer?.setTide(this.tide);
 }
}
