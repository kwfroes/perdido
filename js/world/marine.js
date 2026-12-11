// 0.4.1b — cartografia oceanográfica v1. Derivada da semente-raiz e da costa
// já gerada, sem alterar terreno, colisão, profundidade de nado ou fingerprints.
// Um perfil local por sessão; nunca consultar/gerar os oito mundos vizinhos.
import {TERRAIN,WATER_KIND as WK,TILE as T} from './constants.js';
import {regionById,regionalRoot,REGION_SIZE} from './regions.js';
import {streamSeed} from './seed.js';
import {makeNoise2D,smoothstep} from './noise.js';

export const MARINE_PROFILE_VERSION=1, MARINE_DEPTH_CAP=36, NO_SEA=255;
export const MARINE_TYPES=Object.freeze([
  Object.freeze({id:0,label:'Mar calmo',color:'#a5e4de',waveSpeed:0.8,waveAlpha:.75,foam:0}),
  Object.freeze({id:1,label:'Mar aberto',color:'#a4d4f4',waveSpeed:1.15,waveAlpha:.95,foam:0}),
  Object.freeze({id:2,label:'Mar revolto',color:'#f0ce84',waveSpeed:1.7,waveAlpha:1,foam:.65}),
  Object.freeze({id:3,label:'Mar tempestuoso',color:'#ff9c83',waveSpeed:2.25,waveAlpha:1,foam:.95})
]);
export const MARINE_DEPTH_LABELS=Object.freeze(['Costa rasa','Plataforma','Águas profundas','Oceano profundo']);
const clamp=x=>Math.max(0,Math.min(1,x));
const isSea=(w,i)=>w.terrain[i]===TERRAIN.WATER&&w.waterKind?.[i]===WK.SEA;
export function depthBand(d){return d<=4?0:d<=12?1:d<=25?2:3;}
export function marineClass(exposure,depth){
  const intensity=.12+(clamp(exposure)-.12)*smoothstep(4,20,depth);
  return intensity<.32?0:intensity<.56?1:intensity<.77?2:3;
}
// Campo contínuo nas coordenadas globais. Uma mesma coordenada na costura
// sempre tem a mesma exposição; a terra local pode proteger águas próximas.
export function oceanField(root){
 const code=regionalRoot(root);if(!code)return null;
 const n=makeNoise2D(streamSeed(code,'marine-v1:exposure'));
 const angle=streamSeed(code,'marine-v1:windward')%8;
 const dirs=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]], [dx,dy]=dirs[angle];
 const L= Math.abs(dx)+Math.abs(dy);
 return (gx,gy)=>{
   const x=(gx-600)/600,y=(gy-600)/600,r=Math.max(Math.abs(x),Math.abs(y)),outer=smoothstep(.13,.94,r);
   const directional=(x*dx+y*dy)/L;
   return clamp(.12+outer*(.65+.20*directional)+.19*n(gx/235+13.3,gy/235-7.8));
 };
}
// Transformada de distância Chebyshev limitada: dois passes, sem filas nem
// leitura fora da região. Costa = terra ou água não marítima, borda não é terra.
export function marineDepth(world){
 const {W,H}=world,d=new Uint8Array(W*H);
 for(let i=0;i<d.length;i++)d[i]=isSea(world,i)?MARINE_DEPTH_CAP:0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const i=y*W+x;if(!d[i])continue;
   let v=d[i];if(x>0)v=Math.min(v,d[i-1]+1);
   if(y>0){v=Math.min(v,d[i-W]+1);if(x>0)v=Math.min(v,d[i-W-1]+1);if(x<W-1)v=Math.min(v,d[i-W+1]+1);}
   d[i]=v;
 }
 for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){
   const i=y*W+x;if(!d[i])continue;
   let v=d[i];if(x<W-1)v=Math.min(v,d[i+1]+1);
   if(y<H-1){v=Math.min(v,d[i+W]+1);if(x>0)v=Math.min(v,d[i+W-1]+1);if(x<W-1)v=Math.min(v,d[i+W+1]+1);}
   d[i]=v;
 }
 return d;
}
export function createMarineProfile(world,atlas){
 const r=atlas?.enabled&&regionById(atlas.active),field=r&&oceanField(atlas.rootCode);
 if(!field||world.W!==REGION_SIZE||world.H!==REGION_SIZE||!world.waterKind)return null;
 const depth=marineDepth(world),types=new Uint8Array(depth.length).fill(NO_SEA),tints=new Uint8Array(depth.length);
 const ox=(r.x+1)*REGION_SIZE,oy=(r.y+1)*REGION_SIZE;
 for(let i=0;i<depth.length;i++){
   const d=depth[i];if(!d)continue;
   const exposure=field(ox+i%world.W+.5,oy+Math.floor(i/world.W)+.5);
   types[i]=marineClass(exposure,d);
   // A tonalidade é suave, não uma pintura de quadrados por tipo.
   const depthFactor=smoothstep(4,MARINE_DEPTH_CAP,d);
   tints[i]=Math.round(12*(.26*depthFactor+.74*exposure)*smoothstep(4,14,d));
 }
 return {version:MARINE_PROFILE_VERSION,W:world.W,H:world.H,depth,types,tints,ox,oy};
}
export function marineAt(profile,x,y){
 if(!profile||!Number.isFinite(x)||!Number.isFinite(y))return null;
 const tx=Math.floor(x/T),ty=Math.floor(y/T);
 if(tx<0||ty<0||tx>=profile.W||ty>=profile.H)return null;
 const i=ty*profile.W+tx,k=profile.types[i];if(k===NO_SEA)return null;
 const band=depthBand(profile.depth[i]);
 return {type:MARINE_TYPES[k],depth:profile.depth[i],band,depthLabel:MARINE_DEPTH_LABELS[band]};
}
// 13 tons, fundo azul e transição até azul-marinho frio; o tom base do
// tileset e o gradiente de nado continuam por baixo/por cima desta camada.
export const MARINE_TINTS=Object.freeze(Array.from({length:13},(_,i)=>{
 const f=i/12;return 'rgba('+Math.round(16-8*f)+','+Math.round(84-60*f)+','+Math.round(124-59*f)+','+(.66*f).toFixed(3)+')';
}));
// Somente miolo marítimo (distância > 4), nunca areia, espuma costeira, rio,
// lago ou cheia. Faixas horizontais no cache de chão; custo zero por quadro.
export function drawMarineTint(ctx,profile,tx0,ty0,tx1,ty1,ox=0,oy=0){
 if(!profile)return;
 for(let y=ty0;y<ty1;y++){
   let last=0,begin=tx0;
   for(let x=tx0;x<=tx1;x++){
     const k=x<tx1?profile.tints[y*profile.W+x]:0;
     if(k===last)continue;
     if(last){ctx.fillStyle=MARINE_TINTS[last];ctx.fillRect(ox+(begin-tx0)*T,oy+(y-ty0)*T,(x-begin)*T,T);}
     last=k;begin=x;
   }
 }
}
