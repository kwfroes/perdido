// Movimento visual comum: deslocamento real, orientação estável e ciclo por distância.
// Não altera navegação, velocidades, terreno nem comportamento de cada espécie.
import {quadrupedDirection} from '../data/quadrupedSprites.js';

export function cardinalSerpentDirection(dx,dy,prior='right'){
 if(Math.hypot(dx,dy)<.01)return prior;
 const vert=prior==='up'||prior==='down';
 return Math.abs(dy)>Math.abs(dx)*(vert?.85:1.15)?(dy<0?'up':'down'):(dx<0?'left':'right');
}

export function trackSerpentMotion(a,ox,oy,{dirKey,distanceKey,stepDist,diagonal=false,swims=false}){
 if(!['walk','run',...(swims?['swim']:[])].includes(a.anim))return;
 const dx=a.x-ox,dy=a.y-oy,d=Math.hypot(dx,dy);
 if(!Number.isFinite(d)||d<.005||d>=16)return;
 const previous=a[dirKey]||(a.facing<0?'left':'right');
 a[dirKey]=(diagonal?quadrupedDirection:cardinalSerpentDirection)(dx,dy,previous);
 a[distanceKey]=((a[distanceKey]||0)+d)%(stepDist*4);
}

export function serpentPhase(distance,stepDist){
 return Math.floor(Math.max(0,Number.isFinite(distance)?distance:0)/stepDist)%4;
}
