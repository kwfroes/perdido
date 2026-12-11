// 0.4.2d — física marítima e progressão. Unidade: pixels e segundos reais de simulação.
// Sem estado persistente: semente-raiz, posição, relógio e clima bastam.
// A mesma embarcação pode atravessar qualquer classe; os riscos são físicos.
import { marineAt, NO_SEA } from '../world/marine.js';
import { smoothstep } from '../world/noise.js';
import { streamSeed } from '../world/seed.js';
import { TILE } from '../world/constants.js';
import { CONFIG } from '../core/config.js';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
export const SEA_BALANCE=Object.freeze([
  Object.freeze({current:2,wind:5,found:1,built:0.7,reinforced:.4,sail:.2,effort:1,drag:0,abrasion:0,rest:1,repair:.35}),
  Object.freeze({current:7,wind:13,found:2,built:1.5,reinforced:.8,sail:.4,effort:1.30,drag:.09,abrasion:2,rest:.76,repair:.43}),
  Object.freeze({current:16,wind:28,found:7,built:5,reinforced:1.5,sail:.7,effort:2.05,drag:.22,abrasion:12,rest:.37,repair:.58}),
  Object.freeze({current:23,wind:40,found:12,built:9,reinforced:3,sail:1.5,effort:3.0,drag:.32,abrasion:28,rest:.16,repair:.72}),
]);
export function marinePhase(root) {return streamSeed(root,'marine-v1:current')/4294967296*Math.PI*2;}
// Interpolação entre centros dos tiles, sem fazer corrente marítima entrar no rio.
function parameters(profile,x,y,key){
  const fx=x/TILE-.5,fy=y/TILE-.5,ix=Math.floor(fx),iy=Math.floor(fy);
  let value=0,weight=0;
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){
    const tx=clamp(ix+i,0,profile.W-1),ty=clamp(iy+j,0,profile.H-1),n=ty*profile.W+tx;
    const type=profile.types[n];if(type===NO_SEA)continue;
    const w=(i?fx-ix:1-fx+ix)*(j?fy-iy:1-fy+iy);
    value+=SEA_BALANCE[type][key]*w;weight+=w;
  }
  return weight?value/weight:SEA_BALANCE[0][key];
}
export function marineForces(profile,x,y,{weather,minutes=0,phase=0,built=false,reinforced=false,sailboat=false,skill=0,energy=100}={}){
  const sea=marineAt(profile,x,y);if(!sea)return null;
  const shelter=smoothstep(4,20,sea.depth);
  const param=k=>parameters(profile,x,y,k);
  const rain=clamp(weather?.rain||0),wind=clamp(weather?.windStrength||0);
  const wx=Number.isFinite(weather?.windX)?weather.windX:0,wy=Number.isFinite(weather?.windY)?weather.windY:0;
  const gx=profile.ox+x/TILE,gy=profile.oy+y/TILE;
  // Campo contínuo em coordenadas do atlas: lentas mudanças espaciais e temporais.
  const a=phase+.75*Math.sin(gx/180+gy/260)+.65*Math.sin(minutes/330+gy/190);
  const current=param('current')*shelter,windScale=param('wind')*shelter;
  const cx=Math.cos(a)*current,cy=Math.sin(a)*current;
  const bx=wx*windScale,by=wy*windScale;
  const know=clamp(skill,0,.25),control=1-(sailboat?.50:reinforced?.35:built?.12:0)-know*.48;
  let dx=(cx+bx)*control,dy=(cy+by)*control;
  const mag=Math.hypot(dx,dy),limit=50;if(mag>limit){dx*=limit/mag;dy*=limit/mag;}
  const storm=rain*.40+wind*.16;
  const drag=param('drag')*shelter*(1+storm)*(1-know)*(sailboat?.55:reinforced?.68:1);
  const fatigue=mix(.50,1,smoothstep(0,25,energy)); // ainda é possível remar exausto
  const speed=Math.max(.30,(1-drag)*mix(1,fatigue,shelter));
  const hull=sailboat?'sail':reinforced?'reinforced':built?'built':'found';
  // Vento disponível para propulsão não desaparece na costa; apenas a deriva é abrigada.
  const sailWind=mix(8,param('wind'),shelter);
  return {sea,dx,dy,cx,cy,bx,by,speed,shelter,
    wear:mix(sailboat?.35:reinforced?.65:1,param(hull),shelter),
    abrasion:param('abrasion')*shelter*(1+rain*.7)*(sailboat?.22:reinforced?.48:built?.85:1),
    effort:mix(1,1+(param('effort')-1)*(1+storm)*(1-know)*(sailboat?.42:reinforced?.63:1),shelter),
    rest:mix(1,param('rest')+(1-param('rest'))*(sailboat?.45:reinforced?.26:0),shelter),
    repair:mix(.35,param('repair'),shelter),
    // Fator independente do fôlego: a vela trabalha mesmo com jogador cansado.
    sailSpeed:Math.max(.45,1-drag),sailX:wx*sailWind,sailY:wy*sailWind,wind,rain};
}
export function rowingLoad(f,dx,dy){
  if(!f)return 1;
  const L=Math.hypot(dx,dy);if(!L)return 1;
  const against=-(dx*f.dx+dy*f.dy)/L;
  return clamp(f.effort*(1+clamp(against/75,-.18,.65)),.8,4.5);
}
// Polar simplificada: vento pela popa e través impulsionam; contra o vento,
// rumo direto fica a cargo do remo. Sem remo existe apenas manobra lenta,
// e a deriva pode vencer o leme. Não há bloqueio invisível por classe de mar.
export function boatDrive(f,dx,dy,{sailboat=false,reinforced=false,hasPaddle=true,energy=100,weather=null}={}){
  const len=Math.hypot(dx,dy);if(!len)return {speed:0,load:0,mode:'drift'};
  const base=CONFIG.BOAT_SPEED*(f?.speed??1)*(reinforced&&!sailboat?.93:1);
  if(!sailboat)return {speed:base,load:rowingLoad(f,dx,dy),mode:'row'};
  const wx=f?.sailX??(weather?.windX||0)*8,wy=f?.sailY??(weather?.windY||0)*8;
  const wind=Math.hypot(wx,wy),alignment=wind>.001?(wx*dx+wy*dy)/(len*wind):0;
  const fatigue=mix(.45,1,smoothstep(0,25,energy));
  if(wind<2.5||alignment<-.58){
    const paddle=hasPaddle;
    return {speed:paddle?CONFIG.BOAT_SPEED*(f?.sailSpeed??1)*.76*fatigue:CONFIG.BOAT_SPEED*.13,
      load:paddle?clamp(rowingLoad(f,dx,dy)*.58,.5,2.5):.15,mode:paddle?'paddle':'maneuver'};
  }
  // O través é eficiente, mas vento muito forte obriga a reduzir pano.
  const polar=alignment<0?mix(.53,1,(alignment+.58)/.58):mix(1,1.12,alignment);
  const power=clamp(.66+wind/21,.68,1.72),reef=1-.30*smoothstep(25,40,wind)*(f?.rain??0);
  return {speed:CONFIG.BOAT_SPEED*(f?.sailSpeed??1)*polar*power*reef*mix(.85,1,smoothstep(0,25,energy)),
    load:clamp(.19+(f?.effort??1)*.045+(f?.rain??0)*.08,.20,.45),mode:reef<.94?'reef':'sail'};
}
// Chance de falha depende do mar real ao concluir o reparo; o tempo/custo
// e a recuperação de 0.4.2c não mudam.
export function seaRepairRisk(f,skill=0,storm=false,sailboat=false,reinforced=false){
  return clamp(((f?.repair??.35)+(storm?.12:0))*(1-2*clamp(skill,0,.25))*(sailboat?.78:reinforced?.90:1),.05,.90);
}
export function maritimeWear(f,distance,dt,weatherMult=1){
  if(!f)return distance*weatherMult;
  return (distance*f.wear+f.abrasion*dt)*weatherMult;
}
export function compassDirection(x,y){
  return Math.hypot(x,y)<.01?'—':['L','SE','S','SO','O','NO','N','NE'][(Math.round(Math.atan2(y,x)/(Math.PI/4))+8)%8];
}
