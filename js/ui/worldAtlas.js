// Cartografia independente do clima real. O mapa geral só recebe a miniatura
// de células descobertas, nunca acesso ao gerador de outras regiões.
import {REGIONS} from '../world/regions.js';
import {CHART_SIZE} from '../save/regionState.js';
const COLORS=[null,[78,138,66],[196,128,62],[232,205,148],[44,170,190],[38,120,215],[28,92,225],[150,225,235],[44,110,52],[120,120,112],[196,150,84]];
export function cloudPixel(x,y){
 const n=Math.sin(x*.16+y*.11)+Math.sin(x*.32-y*.24)+Math.sin(y*.38+x*.08);
 const base=Math.round(137+18*n);return [base,base+8,base+11];
}
export function exploredCanvas(chart,{mask=false}={}){
 const c=document.createElement('canvas');c.width=c.height=CHART_SIZE;const g=c.getContext('2d'),img=g.createImageData(CHART_SIZE,CHART_SIZE);
 for(let i=0;i<CHART_SIZE**2;i++){const k=chart?.[i]||0,p=i*4;if(mask&&k)continue;
   const col=COLORS[k]||cloudPixel(i%CHART_SIZE,Math.floor(i/CHART_SIZE));
   img.data[p]=col[0];img.data[p+1]=col[1];img.data[p+2]=col[2];img.data[p+3]=255;
 }
 g.putImageData(img,0,0);return c;
}
export class WorldAtlasView{
 constructor(atlas){this.atlas=atlas;this.selected=atlas.active;this.cache=new Map();}
 image(id){
   const revision=id===this.atlas.active?this.atlas.revision:0,old=this.cache.get(id);
   if(old?.revision===revision)return old.canvas;
   const canvas=exploredCanvas(this.atlas.charts[id]);this.cache.set(id,{revision,canvas});return canvas;
 }
 move(dx,dy){const i=REGIONS.findIndex(r=>r.id===this.selected),x=Math.max(0,Math.min(2,i%3+dx)),y=Math.max(0,Math.min(2,Math.floor(i/3)+dy));this.selected=REGIONS[y*3+x].id;}
 draw(ctx,vw,vh,player){
   const atlas=this.atlas,grid=Math.max(30,Math.min(390,vw-20,vh-82)),cell=Math.floor(grid/3),size=cell*3,x=Math.round((vw-size)/2),y=24;
   ctx.fillStyle='rgba(8,12,10,.96)';ctx.fillRect(0,0,vw,vh);
   ctx.font='bold 11px monospace';ctx.fillStyle='#e9bf84';ctx.textAlign='center';ctx.fillText('Mapa mundial · 3 × 3',vw/2,15,vw-12);
   const hits={regions:[]};
   REGIONS.forEach((r,i)=>{
     const rx=x+(i%3)*cell,ry=y+Math.floor(i/3)*cell;
     ctx.imageSmoothingEnabled=false;ctx.drawImage(this.image(r.id),rx+1,ry+1,cell-2,cell-2);
     const visited=!!atlas.charts[r.id],active=r.id===atlas.active,selected=r.id===this.selected;
     ctx.strokeStyle=selected?'#f4cd8f':active?'#9ac77b':'#817967';ctx.lineWidth=selected?2:1;ctx.strokeRect(rx+.5,ry+.5,cell-1,cell-1);
     ctx.fillStyle='rgba(17,22,18,.78)';ctx.fillRect(rx+2,ry+2,cell-4,13);
     ctx.fillStyle=active?'#cce7ad':'#f3e9d8';ctx.font='bold 8px monospace';ctx.fillText(r.label,rx+cell/2,ry+11,cell-6);
     if(!visited){ctx.font='bold 15px monospace';ctx.fillStyle='#eef0e9';ctx.fillText('?',rx+cell/2,ry+cell/2+5);}
     else{
       if(active){const px=rx+Math.max(4,Math.min(cell-4,player.x/12800*cell)),py=ry+Math.max(17,Math.min(cell-4,player.y/12800*cell));ctx.fillStyle='#221a0f';ctx.fillRect(px-3,py-3,6,6);ctx.fillStyle='#ffd17e';ctx.fillRect(px-2,py-2,4,4);}
       ctx.fillStyle='rgba(17,22,18,.83)';ctx.fillRect(rx+2,ry+cell-12,cell-4,10);ctx.fillStyle='#eee1cb';ctx.font='8px monospace';ctx.fillText(atlas.percent(r.id).toFixed(1).replace('.',',')+'%',rx+cell/2,ry+cell-4,cell-5);
     }
     hits.regions.push({id:r.id,x:rx,y:ry,w:cell,h:cell});
   });
   const selected=REGIONS.find(r=>r.id===this.selected),known=!!atlas.charts[selected.id],status=known?atlas.percent(selected.id).toFixed(1).replace('.',',')+'% explorado':'Não explorada · território desconhecido';
   const by=y+size+6;
   ctx.font='bold 9px monospace';ctx.fillStyle='#ead6b7';ctx.fillText(selected.label+' — '+status,vw/2,by+7,vw-10);
   ctx.font='8px monospace';ctx.fillStyle='#a89c88';ctx.fillText('Expedições entre regiões: em preparação (0.4.0)',vw/2,by+19,vw-10);
   const button=(label,bx,bw)=>{ctx.fillStyle='#392d20';ctx.fillRect(bx,by+25,bw,16);ctx.strokeStyle='#d9a066';ctx.lineWidth=1;ctx.strokeRect(bx+.5,by+25.5,bw-1,15);ctx.fillStyle='#f5e9d6';ctx.font='bold 9px monospace';ctx.fillText(label,bx+bw/2,by+36,bw-8);return {x:bx,y:by+25,w:bw,h:16};};
   hits.local=button('Local (Tab)',vw/2-92,106);hits.close=button('Fechar',vw/2+20,74);
   ctx.textAlign='left';return hits;
 }
}
