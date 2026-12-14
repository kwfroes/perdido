// Cartografia inicial: separada da exploração real. Não toca gerador,
// objetos, habilidades ou outras regiões. Água doce mantém a ilha unida.
import {TERRAIN as TR,WATER_KIND as WK,TILE as T} from './constants.js';
export const BIRTH_SEA_MARGIN=8;
export function birthCartography(world,margin=BIRTH_SEA_MARGIN){
 const {W,H,terrain,waterKind,start,islet}=world;
 if(!terrain||!waterKind||!start||!Number.isInteger(W)||!Number.isInteger(H))return null;
 const x=Math.floor(start.x/T),y=Math.floor((start.y-1)/T);
 if(x<0||y<0||x>=W||y>=H)return null;
 const N=W*H,first=y*W+x;
 if(terrain[first]===TR.WATER)return null;
 const id=islet?.[first]||0,mask=new Uint8Array(N),queue=new Int32Array(N);
 let head=0,tail=1;queue[0]=first;mask[first]=1;
 const sea=i=>terrain[i]===TR.WATER&&waterKind[i]===WK.SEA;
 const neighbors=(i,fn)=>{const xx=i%W;if(xx>0)fn(i-1);if(xx<W-1)fn(i+1);if(i>=W)fn(i-W);if(i<N-W)fn(i+W);};
 // Componentes terrestres + rios/lagos/vaus internos, nunca atravessar mar.
 while(head<tail){const i=queue[head++];neighbors(i,j=>{
   if(mask[j]||sea(j)||(terrain[j]!==TR.WATER&&islet&&islet[j]!==id))return;
   mask[j]=1;queue[tail++]=j;
 });}
 // Faixa marítima por distância até a ilha, só água; outras ilhas
 // jamais entram no mapa inicial, mesmo quando próximas ou diagonais.
 const distance=new Uint8Array(N);head=0;const landEnd=tail;
 for(let k=0;k<landEnd;k++)neighbors(queue[k],j=>{
   if(!mask[j]&&sea(j)&&margin>0){mask[j]=2;distance[j]=1;queue[tail++]=j;}
 });
 head=landEnd;
 while(head<tail){const i=queue[head++],d=distance[i];if(d>=margin)continue;
   neighbors(i,j=>{if(!mask[j]&&sea(j)){mask[j]=2;distance[j]=d+1;queue[tail++]=j;}});
 }
 return mask;
}
