// Nuvens cartográficas em pixel art, independentes do terreno e do clima.
// Cada região é um recorte da mesma textura global; não usa gerador de mundo.
import {regionById} from '../world/regions.js';
import {CHART_SIZE} from '../save/regionState.js';

const N=CHART_SIZE, cache=new Map();
const SKY=[105,125,139];
const BACK=[[110,128,143],[124,144,158],[146,166,177],[167,183,191],[185,199,206],[203,213,215]];
const FRONT=[[103,122,139],[130,151,165],[157,177,187],[188,204,211],[219,229,231],[241,244,237]];
function hash(x,y,k=0){
  let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(k+1,1274126177);
  h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;
}
function lobe(x,y,rx,ry){return {x,y,rx,ry};}
function shape(cx,cy,w,h,gx,gy,layer){
  const r=k=>hash(gx,gy,k+layer*41);
  // Uma base arredondada e quatro massas de alturas diferentes, como cúmulos.
  return [
    lobe(cx,cy+h*.12,w*.48,h*.36),
    lobe(cx-w*.30,cy+h*.03,w*.22,h*.39),
    lobe(cx-w*.12,cy-h*(.20+r(5)*.09),w*.24,h*(.43+r(6)*.07)),
    lobe(cx+w*.12,cy-h*(.25+r(7)*.09),w*.25,h*(.48+r(8)*.05)),
    lobe(cx+w*.32,cy-h*.01,w*.22,h*.37)
  ];
}
function field(lobes,x,y){
  let best=Infinity,selected=null;
  for(const p of lobes){
    const dx=(x-p.x)/p.rx,dy=(y-p.y)/p.ry,d=dx*dx+dy*dy;
    if(d<best){best=d;selected={dx,dy};}
  }
  return {d:best,...selected};
}
function paintCloud(pixels,ox,oy,cx,cy,w,h,gx,gy,layer){
  const lobes=shape(cx,cy,w,h,gx,gy,layer),palette=layer?FRONT:BACK;
  const left=Math.max(0,Math.floor(cx-w*.65-ox)),right=Math.min(N-1,Math.ceil(cx+w*.65-ox));
  const top=Math.max(0,Math.floor(cy-h-oy)),bottom=Math.min(N-1,Math.ceil(cy+h*.7-oy));
  for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
    const wx=x+ox+.5,wy=y+oy+.5, f=field(lobes,wx,wy);
    let shade;
    // Sombra deslocada abaixo da silhueta; nunca deixa o terreno transparecer.
    if(f.d>1){
      if(field(lobes,wx-1,wy-2).d>1)continue;
      shade=0;
    }else{
      // Luz de cima/esquerda em faixas discretas, sem blur nem transparência.
      const light=-f.dy*.78-f.dx*.30+(1-f.d)*.38;
      if(f.d>.86 && light<.15)shade=1;
      else if(light<-.42)shade=1;
      else if(light<-.12)shade=2;
      else if(light<.20)shade=3;
      else if(light<.52)shade=4;
      else shade=5;
    }
    const p=(y*N+x)*3;pixels.set(palette[shade],p);
  }
}
export function cloudTexture(id='C'){
  const r=regionById(id)||regionById('C');if(cache.has(r.id))return cache.get(r.id);
  const ox=(r.x+1)*N,oy=(r.y+1)*N,pixels=new Uint8ClampedArray(N*N*3);
  for(let i=0;i<N*N;i++)pixels.set(SKY,i*3);
  // Ordem estável de trás para frente; as margens de regiões vizinhas coincidem.
  for(let layer=0;layer<2;layer++){
    const sx=layer?36:25,sy=layer?28:20;
    for(let gy=Math.floor((oy-40)/sy);gy<=Math.ceil((oy+N+40)/sy);gy++){
      for(let gx=Math.floor((ox-45)/sx);gx<=Math.ceil((ox+N+45)/sx);gx++){
        const k=layer*20,cx=gx*sx+(gy%2)*sx*.48+(hash(gx,gy,k)-.5)*(layer?22:13)+(layer?9:0);
        const cy=gy*sy+(hash(gx,gy,k+1)-.5)*(layer?16:10)+(layer?7:0);
        const w=(layer?27:29)+hash(gx,gy,k+2)*(layer?17:9),h=(layer?17:15)+hash(gx,gy,k+3)*9;
        paintCloud(pixels,ox,oy,cx,cy,w,h,gx,gy,layer);
      }
    }
  }
  cache.set(r.id,pixels);return pixels;
}
export function cloudPixel(x,y,id='C'){
  const p=(Math.floor(y)*N+Math.floor(x))*3;
  return Array.from(cloudTexture(id).subarray(p,p+3));
}
