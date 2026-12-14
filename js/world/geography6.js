// V6 — plano regional puro. Não gera vizinhos nem guarda terreno no save.
// O token da raiz entra nas sementes regionais. V5 usa o seu esquema antigo.
import {formatCode,streamSeed} from './seed.js';
import {smoothstep,makeNoise2D} from './noise.js';
const PERIMETER=['NO','N','NE','L','SE','S','SO','O'];
const CHILD=/^REG-(NO|N|NE|O|L|SO|S|SE)-([A-Z0-9]+)-(F|M|X)$/;
const D={NO:[-1,-1],N:[0,-1],NE:[1,-1],O:[-1,0],C:[0,0],L:[1,0],SO:[-1,1],S:[0,1],SE:[1,1]};
export const GEO_VERSION=1;
export function geographyToken(root){return streamSeed(root,'geography-v6:root').toString(36).toUpperCase();}
export function geographyContext(code){
 const child=(code.version>=7?/^REG-(NO|N|NE|O|L|SO|S|SE)-([A-Z0-9]+)-(F|M|D|X)$/:CHILD).exec(code.seed);
 return child?{id:child[1],token:child[2]}:{id:'C',token:geographyToken(formatCode(code))};
}
const side=(a,b)=>D[a][0]<D[b][0]?'E':D[a][0]>D[b][0]?'W':D[a][1]<D[b][1]?'S':'N';
// Ao menos uma massa continental de duas regiões externas; ilha central
// nunca se liga ao continente. Outras regiões têm tipologias variadas.
export function geographyPlan(token){
 const n=streamSeed(token,'continent')%PERIMETER.length,a=PERIMETER[n],b=PERIMETER[(n+1)%8];
 const link={a,b,center:145+streamSeed(token,'continent:position')%110,half:31+streamSeed(token,'continent:width')%18};
 const rest=PERIMETER.filter(id=>id!==a&&id!==b).sort((a,b)=>streamSeed(token,'layout:'+a)-streamSeed(token,'layout:'+b));
 const profiles={C:{kind:'central',edges:[]}};
 for(const id of [a,b])profiles[id]={kind:'continental',edges:[{side:side(id,id===a?b:a),to:id===a?b:a,center:link.center,half:link.half}]};
 for(let i=0;i<rest.length;i++)profiles[rest[i]]={kind:i<3?'archipelago':'giant',edges:[]};
 return {version:GEO_VERSION,token,profiles,link};
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const depthAt=(s,x,y,W,H)=>s==='W'?x:s==='E'?W-1-x:s==='N'?y:H-1-y;
const parallelAt=(s,x,y)=>s==='W'||s==='E'?y:x;
export const SEAM_DEPTH=12;
function widthAt(e,d){return e.half+Math.floor(d/4)+Math.floor((d%12)/4);}
export function edgeLand(profile,x,y,W=400,H=W){
 for(const e of profile.edges){const d=depthAt(e.side,x,y,W,H);if(d<SEAM_DEPTH&&Math.abs(parallelAt(e.side,x,y)-e.center)<=widthAt(e,d))return true;}
 return false;
}
export function geographyFor(code){
 const {id,token}=geographyContext(code),plan=geographyPlan(token),profile=plan.profiles[id];
 const kind=profile.kind,noise=makeNoise2D(streamSeed(token,'coast:'+id));
 return {
  metadata:{version:GEO_VERSION,token,id,kind,edges:profile.edges},
  landMin:kind==='archipelago'?.22:.30,landMax:.76,
  smallIsletsCount:kind==='giant'?1:kind==='continental'?2:kind==='archipelago'?3:undefined,
  maskRadius:kind==='archipelago'?.86:kind==='giant'?.98:kind==='continental'?.98:1,
  maskIn:kind==='giant'?.52:kind==='continental'?.50:.40,
  islandSizes:kind==='archipelago'?[6800,5200,3900,3200,2400]:kind==='giant'?[8500,4100,2400]:kind==='continental'?[4600,3200]:null,
  elevation(e,x,y,W,H){
   const near=Math.min(x,y,W-1-x,H-1-y);
   // Faixa marítima simétrica: chegada de barco continua possível em
   // ambos os lados. O continente tem faixa seca contínua reservada.
   if(near<SEAM_DEPTH)return edgeLand(profile,x,y,W,H)?.86-near*.006:.31;
   // Reduz o relevo perto do limite, em vez de cortar a costa com uma quina.
   e=.31+(e-.31)*smoothstep(SEAM_DEPTH,36,near);
   for(const k of profile.edges){
    const d=depthAt(k.side,x,y,W,H),p=parallelAt(k.side,x,y);
    if(d>185)continue;
    const t=clamp((d-SEAM_DEPTH)/150,0,1),center=k.center+(200-k.center)*t+noise(d*.027,5)*Math.min(16,d*.24);
    const width=k.half+Math.min(43,d*.32)+noise(d*.04,31)*Math.min(17,d*.43);
    const core=1-smoothstep(width-7,width+16,Math.abs(p-center));
    const ridge=.32+.38*core+noise(x*.052,y*.052)*.035;
    e=Math.max(e,ridge);
   }
   return e;
  },
  fixedLand(x,y,W,H){return edgeLand(profile,x,y,W,H);},
  reserve(x,y,W,H){return profile.edges.some(k=>depthAt(k.side,x,y,W,H)<18&&Math.abs(parallelAt(k.side,x,y)-k.center)<=k.half+7);},
  check(terrain,waterKind,W,H){
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(Math.min(x,y,W-1-x,H-1-y)>=SEAM_DEPTH)continue;
    const i=y*W+x,want=edgeLand(profile,x,y,W,H);
    if(want?(terrain[i]===3):(terrain[i]!==3||waterKind[i]!==1))return false;
   }
   return true;
  }
 };
}
