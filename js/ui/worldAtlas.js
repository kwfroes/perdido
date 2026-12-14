// Cartografia independente do clima real. O mapa geral só recebe a miniatura
// de células descobertas, nunca acesso ao gerador de outras regiões.
import {REGIONS,regionalDirection,regionGuide} from '../world/regions.js';
import {CHART_SIZE} from '../save/regionState.js';
const COLORS=[null,[78,138,66],[196,128,62],[232,205,148],[44,170,190],[38,120,215],[28,92,225],[150,225,235],[44,110,52],[120,120,112],[196,150,84],[93,104,65],[81,126,108],[139,143,132],[123,151,109],[179,195,178],[229,239,243]];
import {cloudTexture} from './atlasClouds.js';
export {cloudPixel} from './atlasClouds.js';
export function exploredCanvas(chart,{mask=false,id='C'}={}){
 const c=document.createElement('canvas');c.width=c.height=CHART_SIZE;const g=c.getContext('2d'),img=g.createImageData(CHART_SIZE,CHART_SIZE);
 const clouds=cloudTexture(id);
 for(let i=0;i<CHART_SIZE**2;i++){const k=chart?.[i]||0,p=i*4;if(mask&&k)continue;
   const col=COLORS[k],q=i*3;
   img.data[p]=col?col[0]:clouds[q];img.data[p+1]=col?col[1]:clouds[q+1];img.data[p+2]=col?col[2]:clouds[q+2];img.data[p+3]=255;
 }
 g.putImageData(img,0,0);return c;
}
export class WorldAtlasView{
 constructor(atlas){this.atlas=atlas;this.selected=atlas.active;this.route=null;this.cache=new Map();}
 image(id){
   const revision=id===this.atlas.active?this.atlas.revision:0,old=this.cache.get(id);
   if(old?.revision===revision)return old.canvas;
   const visited=this.atlas.charts[id],birth=id==='C'?this.atlas.birthChart:null;
   const chart=birth?Uint8Array.from(birth,(c,i)=>visited?.[i]||c):visited;
   const canvas=exploredCanvas(chart,{id});this.cache.set(id,{revision,canvas});return canvas;
 }
 move(dx,dy){const i=REGIONS.findIndex(r=>r.id===this.selected),x=Math.max(0,Math.min(2,i%3+dx)),y=Math.max(0,Math.min(2,Math.floor(i/3)+dy));this.selected=REGIONS[y*3+x].id;}
 canRoute(){return !!regionalDirection(this.atlas.active,this.selected);}
 toggleRoute(){
   if(!this.canRoute())return false;
   this.route=this.route===this.selected?null:this.selected;return true;
 }
 guide(player){return regionGuide(this.atlas.active,this.route,player.x/32,player.y/32);}
 draw(ctx,vw,vh,player){
   const atlas=this.atlas,grid=Math.max(30,Math.min(390,vw-20,vh-82)),cell=Math.floor(grid/3),size=cell*3,x=Math.round((vw-size)/2),y=24;
   ctx.fillStyle='rgba(8,12,10,.96)';ctx.fillRect(0,0,vw,vh);
   ctx.font='bold 11px monospace';ctx.fillStyle='#e9bf84';ctx.textAlign='center';ctx.fillText('Mapa mundial · 3 × 3',vw/2,15,vw-12);
   const hits={regions:[]};
   REGIONS.forEach((r,i)=>{
     const rx=x+(i%3)*cell,ry=y+Math.floor(i/3)*cell;
     ctx.imageSmoothingEnabled=false;ctx.drawImage(this.image(r.id),rx+1,ry+1,cell-2,cell-2);
     const visited=!!atlas.charts[r.id],active=r.id===atlas.active,selected=r.id===this.selected,route=r.id===this.route;
     ctx.strokeStyle=route?'#75dbef':selected?'#f4cd8f':active?'#9ac77b':'#817967';ctx.lineWidth=selected||route?2:1;ctx.strokeRect(rx+.5,ry+.5,cell-1,cell-1);
     ctx.fillStyle='rgba(17,22,18,.78)';ctx.fillRect(rx+2,ry+2,cell-4,13);
     ctx.fillStyle=active?'#cce7ad':'#f3e9d8';ctx.font='bold 8px monospace';ctx.fillText(r.label,rx+cell/2,ry+11,cell-6);
     if(!visited){ctx.font='bold 15px monospace';ctx.strokeStyle='#293e4b';ctx.lineWidth=2;ctx.strokeText('?',rx+cell/2,ry+cell/2+5);ctx.fillStyle='#f5f3e9';ctx.fillText('?',rx+cell/2,ry+cell/2+5);ctx.lineWidth=1;}
     else{
       if(active){const px=rx+Math.max(4,Math.min(cell-4,player.x/12800*cell)),py=ry+Math.max(17,Math.min(cell-4,player.y/12800*cell));ctx.fillStyle='#221a0f';ctx.fillRect(px-3,py-3,6,6);ctx.fillStyle='#ffd17e';ctx.fillRect(px-2,py-2,4,4);}
       ctx.fillStyle='rgba(17,22,18,.83)';ctx.fillRect(rx+2,ry+cell-12,cell-4,10);ctx.fillStyle='#eee1cb';ctx.font='8px monospace';ctx.fillText(atlas.percent(r.id).toFixed(1).replace('.',',')+'%',rx+cell/2,ry+cell-4,cell-5);
     }
     if(route){ctx.fillStyle='#132a32';ctx.fillRect(rx+3,ry+16,14,11);ctx.fillStyle='#75dbef';ctx.font='bold 9px monospace';ctx.fillText('→',rx+10,ry+24);}
     hits.regions.push({id:r.id,x:rx,y:ry,w:cell,h:cell});
   });
   const selected=REGIONS.find(r=>r.id===this.selected),known=!!atlas.charts[selected.id],status=known?atlas.percent(selected.id).toFixed(1).replace('.',',')+'% explorado':'Não explorada · território desconhecido';
   const by=y+size+6;
   ctx.font='bold 9px monospace';ctx.fillStyle='#ead6b7';ctx.fillText(selected.label+' — '+status,vw/2,by+7,vw-10);
   const guide=this.guide(player),message=guide?'Rota: '+guide.name+' · '+guide.tiles+' tiles até a borda regional':this.canRoute()?'Marcar rumo com E ou botão Rota':'Selecione uma região vizinha cardinal';
   ctx.font='8px monospace';ctx.fillStyle=guide?'#75dbef':'#a89c88';ctx.fillText(message,vw/2,by+19,vw-10);
   const button=(label,bx,bw,enabled=true)=>{ctx.fillStyle=enabled?'#392d20':'#282725';ctx.fillRect(bx,by+25,bw,16);ctx.strokeStyle=enabled?'#d9a066':'#615b51';ctx.lineWidth=1;ctx.strokeRect(bx+.5,by+25.5,bw-1,15);ctx.fillStyle=enabled?'#f5e9d6':'#8d8272';ctx.font='bold 9px monospace';ctx.fillText(label,bx+bw/2,by+36,bw-8);return {x:bx,y:by+25,w:bw,h:16};};
   const bw=Math.min(98,Math.floor((vw-24)/3)),bx=Math.round((vw-(bw*3+8))/2);
   hits.local=button('Local (Tab)',bx,bw);hits.route=button(this.route===this.selected?'Limpar rota':'Marcar rota',bx+bw+4,bw,this.canRoute());hits.close=button('Fechar',bx+2*bw+8,bw);
   ctx.textAlign='left';return hits;
 }
}
