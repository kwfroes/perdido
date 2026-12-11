// 0.4.2b — mudança de contexto de companheiros sem duplicar Animal.
import { bonded, companionStatus, commandCompanion, CALL_RANGE } from '../systems/companions.js';
import { advanceMind } from '../systems/agentMind.js';
import { lineOfSight } from '../engine/perception.js';
import { quadrupedDirection } from '../data/quadrupedSprites.js';
import { FINISHED, houseMap, houseLevel } from './houseIn.js';
import { TILE } from '../world/constants.js';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const point=a=>({x:a.x,y:a.y});
const clearMotion=a=>{a._nav=null;a._compTarget=null;a._yieldPoint=null;a._compThink=0;a._compStuck=0;a._blockedSpawn=false;a.walkMoving=false;a.fleeT=0;a._escape=null;a.mind.plan=null;a.mind.goal='routine';a.mind.hold=0;};
export class CompanionTravelMixin {
  boatPassengers(){return this.companionList().filter(a=>a.companion.aboard);}
  boatPassenger(){return this.boatPassengers()[0]||null;}
  boatPetChoices(){return this.boat.petCapacity&&!this.boat.sailing&&this.companionLand()?this.companionList().filter(a=>!a.companion.aboard&&!a.companion.shelter&&dist(a,this.player)<=CALL_RANGE):[];}
  petCanBoard(a){
    return this.boatPetChoices().includes(a)&&a.companion.mode==='follow'&&!a._blockedSpawn&&!a.sheltered&&!(a.fleeT>0)&&dist(a,this.player)<=60&&
      this.fauna.traversable(a,a.x,a.y)&&lineOfSight(this.fauna.collision,a.x,a.y-2,this.player.x,this.player.y-2)&&
      this.agentNav.segment(a,a,this.player,...a.def.foot,(x,y)=>this.fauna.traversable(a,x,y));
  }
  boatPetOptions(){
    const ready=this.boatPetChoices().filter(a=>this.petCanBoard(a)),both=this.boat.petCapacity>=2&&ready.length===2?[{label:'Embarcar com os dois',run:()=>this.boardWithPets(ready)}]:[];return [...both,...this.boatPetChoices().flatMap(a=>this.petCanBoard(a)?[{label:'Embarcar com '+a.companion.name,hint:this.boat.petCapacity+' lugar(es)',disabled:!this.boat.canNavigate,run:()=>this.boardWithPet(a)}]:[{label:'Chamar '+a.companion.name,hint:companionStatus(a),run:()=>{if(commandCompanion(this.fauna,a,'call',this.player,true))this.toast('Aguarde '+a.companion.name+' chegar perto da canoa.',3);}}])];
  }
  boardWithPet(a){return this.boardWithPets([a]);}
  boardWithPets(pets){
    if(!this.boat.canNavigate||this.boat.grounded||pets.length>this.boat.petCapacity||!pets.length||new Set(pets).size!==pets.length||!pets.every(a=>this.petCanBoard(a))||!this.boat.board(this.player)){this.toast('Não foi possível embarcar juntos. Aguarde em terra firme.',3);return false;}
    if(this.canoeObj&&this.objects.includes(this.canoeObj)){this.removeObject(this.canoeObj);this.delta.remove(this.canoeObj.id);}
    for(const a of pets){a.companion.aboard=true;a.companion.last=point(a);a.companion.anchor=point(a);
    clearMotion(a);this.agentPhysics.remove(a);}this.syncBoatPassenger(0);this.toast(pets.map(a=>a.companion.name).join(' e ')+' a bordo!',3);return true;
  }
  syncBoatPassenger(minutes){
    const pets=this.boatPassengers();if(!pets.length)return;
    if(!this.boat.sailing||!this.boat.petCapacity){this.rescueBoatPassenger();return;}
    for(const [i,a] of pets.entries()){const c=a.companion;if(this.boat.sailboat){if(this.weather.raining||a.mind.needs.fatigue>65)c.cabin=true;else if(a.mind.needs.fatigue<30)delete c.cabin;}const q=this.boat.petSeat(i,c.cabin);Object.assign(a,q,{state:'rest',anim:'sit',resting:true,walkMoving:false,alpha:1,alt:0,lift:0});
    a.walkDir=quadrupedDirection(Math.sin(this.boat.dir*Math.PI/4),-Math.cos(this.boat.dir*Math.PI/4));
    a._lastSimulatedAt=this.clock.minutes;this.agentPhysics.remove(a);
    advanceMind(a.mind,minutes,{rest:true,social:true});}
  }
  drawBoatPassenger(ctx){for(const a of this.boatPassengers())if(this.boat.sailing&&(!a.companion.cabin||this.boat.cabin))this.fauna.drawEntity(ctx,a,this.assets);}
  // ponto de terra real, sem sobrepor jogador, outros agentes ou obstáculos.
  petLandPoint(a,base,max=64,reserved=[]){
    if(!base)return null;
    for(let r=18;r<=max;r+=6)for(let i=0;i<16;i++){
      const ang=i*Math.PI/8,x=base.x+Math.cos(ang)*r,y=base.y+Math.sin(ang)*r;
      if(this.agentPhysics.free(a,x,y,...a.def.foot,(xx,yy)=>this.fauna.traversable(a,xx,yy))&&dist({x,y},base)>=18&&reserved.every(q=>dist(q,{x,y})>=24))return {x,y};
    }
    return null;
  }
  putPetOnLand(a,q,wait=false){
    Object.assign(a,q,{homeX:q.x,homeY:q.y,state:'idle',anim:'idle',resting:false,alpha:1,alt:0,lift:0});
    delete a.companion.aboard;delete a.companion.cabin;delete a.companion.shelter;
    a.companion.anchor=point(q);a.companion.last=point(q);a.companion.mode=wait?'wait':'follow';
    clearMotion(a);this.agentPhysics.set(a,...a.def.foot,'animal');
  }
  disembarkWithPet(){
    const pets=this.boatPassengers(),b=this.boat;let spots=[];
    const plan=(x,y)=>{spots=[];if(!this.footFreeOnLand(x,y))return false;for(const a of pets){const q=this.petLandPoint(a,{x,y},64,spots);if(!q)return false;spots.push(q);}return true;};const landing=b.landingPoint(plan);if(!landing||!plan(landing.x,landing.y))return false;
    this.player.x=landing.x;this.player.y=landing.y;b.state='moored';b.moving=false;b.cabin=false;pets.forEach((a,i)=>this.putPetOnLand(a,spots[i]));return true;
  }
  rescueBoatPassenger(){
    const pets=this.boatPassengers();if(!pets.length)return;
    const b=this.boat,land=this.shorePath(b.x,b.y)?.land||this.world.start;
    for(const a of pets){const valid=(x,y)=>this.fauna.traversable(a,x,y);
    const q=this.petLandPoint(a,land,96)||this.agentPhysics.findFree(a,land.x,land.y,...a.def.foot,valid,128)||this.petLandPoint(a,this.world.start,128)||this.agentPhysics.findFree(a,this.world.start.x,this.world.start.y,...a.def.foot,valid,256);
    if(q){this.putPetOnLand(a,q,true);this.toast(a.companion.name+' alcançou terra firme e aguarda você.',4);}}
  }
  // A porta é a única transição. No save, x/y exteriores permanecem na porta.
  housePetDoor(h){return {x:h.x,y:h.y+26};}
  petInsidePoint(a,h){
    const map=h.scene?.map||houseMap(houseLevel(h.type),false);
    const start=map.start, sign=a.species==='gato'?-1:1;
    const candidates=[{x:start.x+sign*30,y:start.y-25},{x:start.x+sign*46,y:start.y-40},{x:start.x-sign*30,y:start.y-25},start];
    return candidates.find(q=>{
      if(map.at(Math.floor(q.x/TILE),Math.floor((q.y-1)/TILE))===4)return false;
      const [w,hh]=a.def.foot,sc=h.scene;
      return !sc||![...sc.collision.query(q.x-w/2,q.y-hh,q.x+w/2,q.y)].some(r=>q.x-w/2<r.x+r.w&&q.x+w/2>r.x&&q.y-hh<r.y+r.h&&q.y>r.y);
    })||null;
  }
  companionShelterStep(a,dt){
    if(!bonded(a)||a.companion.aboard||a.fleeT>0||this.tideDepthAt?.(a.x,a.y))return false;
    const c=a.companion, n=a.mind.needs, rain=!!this.weather.raining, inside=this.cave?.isHouse?this.cave.home:null;
    if(c.shelter)return true;
    const tired=n.fatigue>65;
    if(c.mode!=='follow'&&!rain&&!tired)return false;
    if(!rain&&!inside&&!tired)return false;
    if(!this.cave&&c.mode==='follow'&&dist(a,this.player)>210)return false;
    const h=this.homes.filter(h=>!h.inHouse&&(FINISHED.has(h.type)||h.type==='abrigo')&&dist(a,this.housePetDoor(h))<=180&&
      (rain||tired||h===inside)&&(!inside||h===inside||rain)).sort((x,y)=>dist(a,this.housePetDoor(x))-dist(a,this.housePetDoor(y)))[0];
    if(!h||n.thirst>90||n.hunger>90)return false;
    if(h.type==='abrigo'){
      const q={x:h.x,y:h.y+2};
      if(dist(a,q)<=16){a.state='rest';a.anim='rest';a.resting=true;a._compState='shelter';return true;}
      if(this.fauna.traversable(a,q.x,q.y)){a.state='walk';a.anim='walk';a.resting=false;this.fauna.step(a,q.x,q.y,a.def.speed*1.4,dt);a._compState='shelter';return true;}
      return false;
    }
    const door=this.housePetDoor(h);
    if(dist(a,door)<=18&&lineOfSight(this.fauna.collision,a.x,a.y-2,door.x,door.y-2)){
      const q=this.petInsidePoint(a,h);if(!q)return false;
      c.shelter={house:h.id,...q,since:this.clock.minutes,...(tired?{tired:true}:{})};Object.assign(a,door,{state:'rest',anim:'rest',resting:true});clearMotion(a);this.agentPhysics.remove(a);return true;
    }
    if(!this.fauna.traversable(a,door.x,door.y))return false;
    a.state='walk';a.anim='walk';a.resting=false;a._compState='shelter';this.fauna.step(a,door.x,door.y,a.def.speed*1.5,dt);return true;
  }
  syncPetShelters(dt,minutes){
    const outside=this.cave?this._over?.collision:this.collision;
    if(outside)this.agentPhysics.collision=outside;
    this.fauna.physics=this.agentPhysics;this.fauna.nav=this.agentNav;
    for(const a of this.companionList()){
      const c=a.companion;if(c.aboard)continue;
      if(c.shelter){
        const h=this.homes.find(h=>h.id===c.shelter.house&&FINISHED.has(h.type));
        const inside=this.cave?.isHouse&&this.cave.home===h;
        const q=h&&this.petInsidePoint(a,h);if(q){c.shelter.x=q.x;c.shelter.y=q.y;}
        const leave=!h||!q||a.mind.needs.thirst>88||a.mind.needs.hunger>88||
          (!inside&&this.clock.minutes-(c.shelter.since??0)>=12&&((!this.weather.raining&&(!c.shelter.tired||a.mind.needs.fatigue<30))||(!this.cave&&c.mode==='follow'&&dist(this.player,h)>240)));
        if(leave){const base=h?this.housePetDoor(h):point(a),at=this.petLandPoint(a,base,60);
          if(at){const anchor=c.anchor,last=c.last,wait=c.mode==='wait';this.putPetOnLand(a,at,wait);if(wait&&this.fauna.traversable(a,anchor.x,anchor.y))c.anchor=anchor;if(!wait&&this.fauna.traversable(a,last.x,last.y))c.last=last;}
        }
        if(c.shelter){a._lastSimulatedAt=this.clock.minutes;advanceMind(a.mind,minutes,{rest:true});this.agentPhysics.remove(a);continue;}
      }
      if(this.cave?.isHouse){
        const ox=a.x,oy=a.y;if(this.companionShelterStep(a,dt)){a._lastSimulatedAt=this.clock.minutes;advanceMind(a.mind,minutes,{rest:a.resting,moving:dist(a,{x:ox,y:oy})>.1});}
      }
    }
  }
  indoorPetEntities(){
    if(!this.cave?.isHouse||this.cave.upper)return [];
    return this.companionList().filter(a=>a.companion.shelter?.house===this.cave.home.id).map(a=>{
      const q=a.companion.shelter;return Object.assign(Object.create(a),{x:q.x,y:q.y,state:'rest',anim:'rest',walkMoving:false});
    }).sort((a,b)=>a.sortY-b.sortY);
  }
}
