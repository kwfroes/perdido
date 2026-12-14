// Vista exclusivamente gráfica: o terreno gerado, as regras de salinidade e
// o TideField permanecem intactos. Os dois renderizadores usam a mesma máscara.
import {TERRAIN as TR,TILE as T} from './constants.js';
import {drawBlob} from '../engine/autotile.js';
export function wetTile(world,tide,i){
 return world.terrain[i]===TR.WATER||!!(tide?.active&&tide.flooded(i));
}
export function brackishCorners(world,tide,x,y){
 const {W,H}=world;
 const corner=(cx,cy)=>{
  let total=0,n=0;
  for(let dy=-1;dy<=0;dy++)for(let dx=-1;dx<=0;dx++){
   const xx=cx+dx,yy=cy+dy;if(xx<0||yy<0||xx>=W||yy>=H)continue;
   const i=yy*W+xx;if(!wetTile(world,tide,i))continue;
   total+=tide?.flooded(i)?4:world.brackishShade?.[i]||0;n++;
  }
  return n?Math.round(total*4/n):0;
 };
 return [corner(x,y),corner(x+1,y),corner(x,y+1),corner(x+1,y+1)];
}
export function shadeAt(c,u,v){return (c[0]*(1-u)+c[1]*u)*(1-v)+(c[2]*(1-u)+c[3]*u)*v;}
const sheets=new WeakMap(),MAX_TILES=384;
function sourceFor(sheet){
 if(sheets.has(sheet))return sheets.get(sheet);
 try{
  const c=document.createElement('canvas');c.width=sheet.width;c.height=sheet.height;const g=c.getContext('2d');g.drawImage(sheet,0,0);
  const entry={pixels:g.getImageData(0,0,c.width,c.height).data,width:c.width,tiles:new Map()};
  sheets.set(sheet,entry);return entry;
 }catch{ sheets.set(sheet,null);return null;}
}
// Cor bilinear por pixel, cache limitado por folha. Somente os pixels azuis
// da água recebem pigmento; espuma, areia molhada e transparência são intactas.
export function drawBrackishTile(ctx,sheet,index,x,y,corners,fallback){
 if(!corners.some(Boolean)){drawBlob(ctx,sheet,index,x,y,T);return;}
 const src=sourceFor(sheet);if(!src){drawBlob(ctx,fallback||sheet,index,x,y,T);return;}
 const key=index+':'+corners.join(',');let tile=src.tiles.get(key);
 if(tile){src.tiles.delete(key);src.tiles.set(key,tile);}
 else{
  tile=document.createElement('canvas');tile.width=tile.height=T;const g=tile.getContext('2d'),im=g.createImageData(T,T),d=im.data;
  const sx=(index%8)*T,sy=Math.floor(index/8)*T;
  for(let py=0;py<T;py++)for(let px=0;px<T;px++){
   const a=((sy+py)*src.width+sx+px)*4,b=(py*T+px)*4;
   const r=src.pixels[a],gr=src.pixels[a+1],bl=src.pixels[a+2],alpha=src.pixels[a+3];
   const f=alpha&&bl>r?shadeAt(corners,(px+.5)/T,(py+.5)/T)*(.55/16):0;
   d[b]=Math.round(r+(82-r)*f);d[b+1]=Math.round(gr+(91-gr)*f);d[b+2]=Math.round(bl+(47-bl)*f);d[b+3]=alpha;
  }
  g.putImageData(im,0,0);src.tiles.set(key,tile);
  if(src.tiles.size>MAX_TILES)src.tiles.delete(src.tiles.keys().next().value);
 }
 ctx.drawImage(tile,x,y);
}
