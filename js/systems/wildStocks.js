// h3 — estoques locais sem criar agentes. Chaves derivam apenas de terreno
// estático da região; maré, chuva ou tempo real não mudam a identidade.
import {populationEnabled} from './populationLife.js';
import {TERRAIN as TR,WATER_KIND as WK,TILE as T} from '../world/constants.js';
const SIZE=8,DAY=1440,caches=new WeakMap();
const CONFIG={fish:{capacity:6,interval:DAY/2},worm:{capacity:3,interval:DAY}};
const category=(w,i,type)=>{
 if(type==='worm')return [TR.GRASS,TR.DIRT].includes(w.terrain[i])?'soil':null;
 if(w.terrain[i]!==TR.WATER)return null;
 if(w.brackish?.[i])return 'estuary';
 const k=w.waterKind?.[i];
 return k===WK.SEA?'sea':k===WK.LAKE?'lake':k===WK.RIVER||k===WK.FORD?'river':null;
};
// Um setor pode conter duas lagoas isoladas. A menor célula do componente
// identifica o estoque; não compartilha peixes através de terra ou salinidade.
export function stockKey(w,type,p){
 if(!CONFIG[type]||!Number.isFinite(p?.x)||!Number.isFinite(p?.y))return null;
 const x=Math.floor(p.x/T),y=Math.floor(p.y/T);
 if(x<0||y<0||x>=w.W||y>=w.H)return null;
 const i=y*w.W+x,c=category(w,i,type);if(!c)return null;
 let cache=caches.get(w);if(!cache)caches.set(w,cache={fish:new Map(),worm:new Map()});
 const keys=cache[type];if(keys.has(i))return keys.get(i);
 const x0=Math.floor(x/SIZE)*SIZE,y0=Math.floor(y/SIZE)*SIZE,x1=Math.min(w.W,x0+SIZE),y1=Math.min(w.H,y0+SIZE);
 let anchor=i;const seen=new Set([i]),queue=[i];
 for(let n=0;n<queue.length;n++){
   const j=queue[n],a=j%w.W,b=Math.floor(j/w.W);anchor=Math.min(anchor,j);
   for(const [u,v] of [[a-1,b],[a+1,b],[a,b-1],[a,b+1]]){
     if(u<x0||u>=x1||v<y0||v>=y1)continue;
     const k=v*w.W+u;if(!seen.has(k)&&category(w,k,type)===c){seen.add(k);queue.push(k);}
   }
 }
 const key='estoque:'+type+':'+c+':'+anchor;
 for(const cell of seen)keys.set(cell,key);
 return key;
}
function read(g,type,p){
 if(!populationEnabled(g.world))return {available:Infinity,key:null};
 const key=stockKey(g.world,type,p);if(!key)return {available:0,key:null};
 const {capacity,interval}=CONFIG[type],now=g.clock.minutes,raw=g.delta.harvest.get(key);
 const m=typeof raw==='string'&&/^(\d+):(\d+(?:\.\d+)?)$/.exec(raw);
 let available=capacity,next=now+interval;
 if(m&&+m[1]>=0&&+m[1]<capacity&&Number.isFinite(+m[2])&&+m[2]>=0&&+m[2]<=now+interval+1e-5){
   available=+m[1];next=+m[2];
   if(now>=next){const n=1+Math.floor((now-next)/interval);available=Math.min(capacity,available+n);next+=n*interval;}
 }
 // Registro só é necessário enquanto o estoque está incompleto.
 if(available===capacity&&raw!=null)g.delta.harvest.delete(key);
 return {key,available,next,capacity,interval};
}
export const stockAvailable=(g,type,p)=>read(g,type,p).available>0;
export function takeStock(g,type,p){
 const s=read(g,type,p);if(!s.available)return false;if(!s.key)return true;
 const next=s.available===s.capacity?g.clock.minutes+s.interval:s.next;
 g.delta.harvest.set(s.key,(s.available-1)+':'+next);
 return true;
}
export function stockState(g,type,p){return read(g,type,p);}
