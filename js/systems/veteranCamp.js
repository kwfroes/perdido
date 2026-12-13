// h1: temporary shelter geometry. No world objects, inventory, fire or save mutation.
export const CAMP=Object.freeze({width:96,height:104,halfW:44,depth:44,front:12});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function campGeometry(x,y){
 return {x,y,closed:false,body:{x:x-44,y:y-44,w:88,h:44},entrance:{x,y:y+16},slots:[{x,y:y-12},{x:x-20,y:y-16},{x:x+20,y:y-16}]};
}
export function campFits(c,{dry,free,reachable,threat}){
 if(threat(c)||threat(c.entrance))return false;
 // sample the entire floor and front approach, not just center.
 for(let dx=-44;dx<=44;dx+=11)for(let dy=-44;dy<=16;dy+=10){
  const x=c.x+dx,y=c.y+dy;
  if(!dry(x,y)||!free(x,y,12,12))return false;
 }
 return free(c.x,c.y,88,44)&&free(c.entrance.x,c.entrance.y,20,16)&&reachable(c.entrance);
}
export function findCamp(owner,checks){
 for(const r of [96,128,160])for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  const c=campGeometry(Math.round(owner.x+Math.cos(a)*r),Math.round(owner.y+Math.sin(a)*r));
  if(dist(owner,c.entrance)>32&&campFits(c,checks))return c;
 }
 return null;
}
export function campVisible(c,v){return c.x+48>=v.x&&c.x-48<=v.x+v.w&&c.y+12>=v.y&&c.y-92<=v.y+v.h;}
export function campEntities(c,v){return c&&c.phase!=='approach'&&c.phase!=='setup'&&campVisible(c,v)?[{veteranCamp:c,layer:'base',sortY:c.y-44},{veteranCamp:c,layer:'roof',sortY:c.y}]:[];}
export function drawCamp(ctx,assets,c,layer){
 const im=c.closed?(layer==='base'?assets.veteranCampClosedBase:assets.veteranCampClosedRoof):(layer==='base'?assets.veteranCampBase:assets.veteranCampRoof);
 if(im)ctx.drawImage(im,Math.round(c.x-48),Math.round(c.y-92),96,104);
}

export const CAMP_RULES=Object.freeze({rainSeconds:8,drySeconds:10,retrySeconds:12,moveTimeout:35,setupSeconds:1.4,packSeconds:1.2});
export function campWantsShelter(hour,rainSeconds,heavy){return hour>=18||hour<5.5||heavy||rainSeconds>=CAMP_RULES.rainSeconds;}
export function campSnapshot(c){return {x:c.x,y:c.y,closed:!!c.closed,phase:c.phase,index:c.index,leg:c.leg,manual:!!c.manual,fire:c.fire?{x:c.fire.x,y:c.fire.y}:null};}
export function validCamp(raw,max,count){
 if(raw===undefined||raw===null)return true;
 const finite=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<max&&p.y>=0&&p.y<max;
 return finite(raw)&&raw.x>=44&&raw.x<=max-44&&raw.y>=44&&raw.y<=max-16&&typeof raw.closed==='boolean'&&typeof raw.manual==='boolean'&&
 ['approach','setup','enter','rest','exit','pack'].includes(raw.phase)&&Number.isInteger(raw.index)&&raw.index>=0&&raw.index<=count&&['gate','slot'].includes(raw.leg)&&
 (raw.fire===null||(raw.phase==='rest'&&finite(raw.fire)&&Math.hypot(raw.fire.x-raw.x,raw.fire.y-raw.y)>=62&&Math.hypot(raw.fire.x-raw.x,raw.fire.y-raw.y)<=100));
}
export const campInside=(c,p)=>p.x>c.x-40&&p.x<c.x+40&&p.y<c.y&&p.y>c.y-42;
export function findCampFire(c,check){
 for(const [dx,dy] of [[-52,52],[52,52],[-70,52],[70,52],[0,76],[-36,80],[36,80],[-85,38],[85,38],[-65,70],[65,70]]){
  const p={x:c.x+dx,y:c.y+dy};
  if(check(p))return p;
 }return null;
}
