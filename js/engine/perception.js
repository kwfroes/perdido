// Percepção: geometria exata, perfis por espécie e estímulos sonoros temporários.
// Os eventos guardam a posição no instante do som, nunca a posição atual do emissor.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function intersects(ax,ay,bx,by,r){
  let lo=0,hi=1;
  for(const [p,d,min,max] of [[ax,bx-ax,r.x,r.x+r.w],[ay,by-ay,r.y,r.y+r.h]]){
    if(Math.abs(d)<1e-9){if(p<=min||p>=max)return false;continue;}
    let l=(min-p)/d,h=(max-p)/d;if(l>h)[l,h]=[h,l];
    lo=Math.max(lo,l);hi=Math.min(hi,h);if(lo>=hi)return false;
  }
  return lo<1&&hi>0;
}
export function occluders(c,ax,ay,bx,by){
  if(!c)return [];
  return [...c.query(Math.min(ax,bx),Math.min(ay,by),Math.max(ax,bx),Math.max(ay,by))]
    .filter(r=>r.owner!=='water'&&intersects(ax,ay,bx,by,r));
}
export function lineOfSight(c,ax,ay,bx,by){return occluders(c,ax,ay,bx,by).length===0;}
export const HUMAN_SENSES={vision:140,hearing:145,fov:185,touch:14,nightVision:.45};
const PROFILES={
  jabuti:[65,65,210,.45],teiu:[110,115,220,.48],cururu:[65,105,260,.85],
  girino:[32,48,300,.7],sanhaco:[130,110,270,.45],pinguim_magalhaes:[115,105,260,.55],gralha_azul:[155,135,280,.45],veado_campeiro:[155,175,270,.75],garca:[155,110,280,.45],
  coruja:[175,180,150,1],morcego:[40,165,300,.9],gato:[165,170,170,.9],cachorro_do_mato:[145,190,195,.85],graxaim_do_campo:[150,185,205,.85],
  lontra:[125,155,280,.8],martim_pescador:[165,115,270,.45],biguatinga:[145,100,280,.45],capivara:[120,150,260,.68],sarue:[95,140,220,.9],tatu_bola:[65,115,240,.85],calango:[100,95,260,.45],
  uca:[64,80,360,.60],guaiamum:[72,90,360,.85],aratu:[78,85,360,.60],onca:[155,175,230,.94],sucuarana:[160,185,230,.92],sucuri:[100,75,360,.85],jiboia:[112,85,360,.9],cascavel:[75,100,250,.8],escorpiao:[32,80,320,.8]
};
export function animalSenses(a){
  const [vision,hearing,fov,nightVision]=PROFILES[a.species]||[90,90,220,.5];
  return {vision,hearing,fov,nightVision,touch:Math.max(6,(a.def?.foot?.[0]||8)*.65),nocturnal:a.def?.activity==='night'};
}
export function facingVector(o){
  if(Array.isArray(o.face)&&Math.hypot(...o.face)>0)return o.face;
  if(Array.isArray(o._senseFace))return o._senseFace;
  if(typeof o.facing==='string'){
    const s=o.facing.toLowerCase();return [s.includes('left')?-1:s.includes('right')?1:0,s.includes('up')?-1:s.includes('down')?1:0];
  }return [o.facing||1,0];
}
export function perceive(c,observer,target,profile,{dark=false,noise=0,rain=false,lit=false}={}){
  const dx=target.x-observer.x,dy=target.y-observer.y,d=Math.hypot(dx,dy);
  const visible=()=>lineOfSight(c,observer.x,observer.y-2,target.x,target.y-2);
  // Contato não atravessa parede mesmo em distância mínima.
  if(d<=(profile.touch||8)&&visible())return {sense:'contact',x:target.x,y:target.y,distance:d,confidence:1};
  const face=facingVector(observer),len=Math.hypot(...face)||1,cos=d?(dx*face[0]+dy*face[1])/(d*len):1;
  const factor=Number.isFinite(target.visualFactor)?clamp(target.visualFactor,.12,1.25):1;
  const exposure=lit?Math.max(.72,factor):factor;
  const range=(profile.vision||0)*exposure*(dark&&!lit?(profile.nightVision??(profile.nocturnal?1:.5)):1)*(rain ? .82 : 1);
  if(d<=range&&cos>=Math.cos((profile.fov||180)*Math.PI/360)&&visible())
    return {sense:'vision',x:target.x,y:target.y,distance:d,confidence:1};
  // Compatibilidade com chamadas antigas/isoladas. A sessão usa SoundField.
  if(noise>0&&d<=(profile.hearing||0)*noise*(rain ? .75 : 1))
    return {sense:'hearing',x:target.x,y:target.y,distance:d,confidence:.6};
  return null;
}
export const SOUND_RADIUS={step:65,crouch:28,crawl:9,run:125,splash:105,tool:185,bow:95,impact:145,rattle:100,call:90};
export class SoundField {
  constructor(limit=192){this.limit=limit;this.events=[];this.now=0;this.seq=0;this.motion=new WeakMap();}
  advance(dt){this.now+=Math.max(0,dt);this.events=this.events.filter(e=>e.expires>this.now);}
  clear(){this.events=[];this.motion=new WeakMap();}
  emit(source,kind,x,y,radius=SOUND_RADIUS[kind],ttl=.85){
    if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(radius)||radius<=0)return null;
    const e={id:++this.seq,source,kind,x,y,radius,expires:this.now+ttl};
    this.events.push(e);if(this.events.length>this.limit)this.events.shift();return e;
  }
  // Distância realmente percorrida, não tecla apertada nem velocidade desejada.
  moved(source,dx,dy,kind='step',sz=12,radius=SOUND_RADIUS[kind]){
    const d=Math.hypot(dx,dy);if(d<.01||d>80)return;
    const acc=(this.motion.get(source)||0)+d;
    if(acc>=sz){this.motion.set(source,acc%sz);this.emit(source,kind,source.x,source.y,radius);}else this.motion.set(source,acc);
  }
  hear(c,o,profile,{rain=false,filter=()=>true,after=0}={}){
    let best=null;
    for(const e of this.events){
      if(e.source===o||e.id<=after||e.expires<=this.now||!filter(e))continue;
      const d=Math.hypot(e.x-o.x,e.y-o.y),base=Math.min(e.radius,profile.hearing||0)*(rain ? .72 : 1);
      if(d>=base)continue;
      const walls=occluders(c,o.x,o.y-2,e.x,e.y-2);
      const reach=base*Math.pow(.62,Math.min(4,walls.length));
      if(d>=reach)continue;
      const confidence=clamp(1-d/reach,.05,.95),strength=confidence*(e.radius/125);
      if(best&&best.strength>=strength)continue;
      // Localização aproximada e determinística por ouvinte/evento.
      const seed=(Number(o.seed)||Number(o.id)||Math.round(o.x*31+o.y*17))>>>0;
      const angle=(((Math.imul(e.id^seed,2654435761)>>>0)%360)*Math.PI)/180;
      const error=Math.min(32,4+d*.12+walls.length*7)*(1-confidence*.6);
      best={sense:'hearing',event:e.id,kind:e.kind,x:e.x+Math.cos(angle)*error,y:e.y+Math.sin(angle)*error,distance:d,confidence,strength,source:e.source,...(e.threat?{threat:{...e.threat}}:{}),...(e.waterThreat?{waterThreat:true}:{})};
    }return best;
  }
}
// Elimina referência ao emissor antes de persistir a lembrança.
export function sensoryMemory(p){const {source,...snapshot}=p;return snapshot;}
