import {WorldAtlasView,exploredCanvas} from './worldAtlas.js';
import {CHART_CELL,CHART_SIZE} from '../save/regionState.js';
import { TERRAIN as TR, BIOME as BI, TILE as T } from '../world/constants.js';
import { CONFIG } from '../core/config.js';

// ícone da canoa no mapa (9x5 px; o = contorno, w = madeira, l = madeira clara)
const CANOE_ICON = ['.ooooooo.', 'olllllllo', 'owwwwwwwo', '.owwwwwo.', '..ooooo..'];
const ICON_COL = { o: '#1a0f08', w: '#8a5228', l: '#c48a52' };

// Mapa-múndi (tecla M): visão geral do mundo gerado, com 1 pixel por tile, para avaliar a semente.
const COL = { [TR.GRASS]: [78, 138, 66], [TR.DIRT]: [196, 128, 62], [TR.SAND]: [232, 205, 148], [TR.WATER]: [44, 170, 190] };
const BCOL = { [BI.FOREST]: [44, 110, 52], [BI.ROCKY]: [120, 120, 112], [BI.CAATINGA]: [196, 150, 84] };
const WCOL = { 1: [44, 170, 190], 2: [38, 120, 215], 3: [28, 92, 225], 4: [150, 225, 235] };   // mar, lago, rio, vau (só no gerador v2)

export class Overview {
  constructor(world,atlas=null) {
    this.world = world; this.open = false;
    const { W, H } = world, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), img = g.createImageData(W, H);
    for (let i = 0; i < W * H; i++) {
      let col = COL[world.terrain[i]]; const b = BCOL[world.biome[i]]; if (b && world.terrain[i] === TR.GRASS) col = b;
      if (world.waterKind && world.terrain[i] === TR.WATER) col = WCOL[world.waterKind[i]] || col;
      if(world.cold?.[i])col=[null,[139,143,132],[123,151,109],[179,195,178],[229,239,243]][world.cold[i]];else if(world.brackish?.[i])col=[81,126,108];else if(world.biome[i]===BI.MANGUE)col=[93,104,65];
      img.data[i * 4] = col[0]; img.data[i * 4 + 1] = col[1]; img.data[i * 4 + 2] = col[2]; img.data[i * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    // A carta inicial mostra somente terreno, nunca os pontos de interesse.
    this.birthTerrain=atlas?.birthMask?img:null;
    g.fillStyle = '#d83030';
    for (const p of world.pois) g.fillRect(p.tx - 1, p.ty - 1, 3, 3);
    this.baseCanvas=c;this.canvas=c;this.atlas=atlas?.enabled?atlas:null;this.mode='local';
    if(this.atlas){this.worldView=new WorldAtlasView(this.atlas);this.canvas=document.createElement('canvas');this.canvas.width=W;this.canvas.height=H;this._mapRevision=-1;this.refreshChart();}

  }
  refreshChart(){
    if(!this.atlas||this._mapRevision===this.atlas.revision)return;
    const g=this.canvas.getContext('2d');g.clearRect(0,0,this.world.W,this.world.H);
    if(this.birthTerrain){
      g.putImageData(this.birthTerrain,0,0);
      g.fillStyle='#d83030';for(const p of this.world.pois)if(this.atlas.discovered(p.tx,p.ty))g.fillRect(p.tx-1,p.ty-1,3,3);
    }else g.drawImage(this.baseCanvas,0,0);
    g.imageSmoothingEnabled=false;g.drawImage(exploredCanvas(this.atlas.charts[this.atlas.active],{mask:true,id:this.atlas.active}),0,0,this.world.W,this.world.H);
    if(this.birthTerrain){
      const {W,H}=this.world,mask=this.atlas.birthMask,chart=this.atlas.charts[this.atlas.active],data=g.getImageData(0,0,W,H),source=this.birthTerrain.data;
      for(let i=0;i<mask.length;i++){
        if(!mask[i])continue;
        const x=i%W,y=Math.floor(i/W);
        if(chart[Math.floor(y/CHART_CELL)*CHART_SIZE+Math.floor(x/CHART_CELL)])continue;
        const p=i*4;data.data[p]=source[p];data.data[p+1]=source[p+1];data.data[p+2]=source[p+2];data.data[p+3]=255;
      }
      g.putImageData(data,0,0);
    }
    this._mapRevision=this.atlas.revision;
  }
  known(tx,ty){return !this.atlas||this.atlas.discovered(tx,ty);}
  toggleMode(){if(!this.atlas)return false;this.mode=this.mode==='local'?'world':'local';this.hits=null;this.layout=null;return true;}
  toggle() { this.open = !this.open; if (this.open) {this.cursor = null;this.mode='local';} }
  // tile do mapa sob (x, y) em coordenadas lógicas, ou null se fora do desenho do mapa (usa o layout do último quadro)
  tileAt(x, y) { if(this.mode==='world')return null;const L = this.layout; if (!L || x < L.x0 || y < L.y0 || x >= L.x0 + L.w || y >= L.y0 + L.h) return null;
    return { tx: Math.max(0, Math.min(this.world.W - 1, Math.floor((x - L.x0) / (L.sx||L.s)))), ty: Math.max(0, Math.min(this.world.H - 1, Math.floor((y - L.y0) / (L.sy||L.s)))) }; }
  draw(ctx, vw, vh, player, camera, worldViewW = vw, worldViewH = vh) {
    if(this.mode==='world'&&this.worldView){this.hits=this.worldView.draw(ctx,vw,vh,player);this.layout=null;return;}
    this.refreshChart();
    // Um bloco central para título, mapa, botões e rodapé. Reserva a altura real
    // das legendas e usa a mesma largura para desenhar e testar cliques.
    ctx.save();
    ctx.textAlign='left';ctx.textBaseline='alphabetic';
    const { W,H }=this.world, margin=6, TOP=28;
    const panelW=Math.max(1,Math.min(vw-2*margin,Math.max(300,Math.min(420,vh-88))));
    const panelX=Math.floor((vw-panelW)/2);
    const legend=[...(this.atlas?['Nuvens: desconhecido',...(this.birthTerrain?['Ilha natal: carta inicial']:[])]:[]),'Vermelho: lugar','Azul-claro: vau','Ocre: Caatinga',...(this.world.cold?['Branco: neve']:[]),...(this.bundles?.length?['Amarelo: trouxa']:[])];
    const controls=this.touch?['Toque no mapa para marcar o destino']:['Clique ou setas + E: destino','M / Esc: fechar','K: copiar código'];
    ctx.font='9px monospace';
    const wrap=parts=>{
      const lines=[];let line='';
      for(const part of parts){
        const candidate=line?line+' | '+part:part;
        if(line&&ctx.measureText(candidate).width>panelW){lines.push(line);line=part;}else line=candidate;
      }
      if(line)lines.push(line);return lines;
    };
    const controlLines=wrap(controls),legendLines=wrap(legend);
    const lineH=11,BOT=26+lineH*(controlLines.length+legendLines.length);
    const fit=Math.max(1/Math.max(W,H),Math.min((vh-TOP-BOT)/H,panelW/W));
    const s=fit>=1?Math.floor(fit*2)/2:fit;
    const w=Math.max(1,Math.floor(W*s)),h=Math.max(1,Math.floor(H*s));
    const x0=Math.floor((vw-w)/2), y0=TOP+Math.max(0,Math.floor((vh-TOP-BOT-h)/2));
    const sx=w/W,sy=h/H;
    this.layout={x0,y0,w,h,s:sx,sx,sy,panelX,panelW};
    ctx.fillStyle='rgba(8,12,10,0.96)';ctx.fillRect(0,0,vw,vh);
    ctx.imageSmoothingEnabled=s<1;ctx.drawImage(this.canvas,x0,y0,w,h);ctx.imageSmoothingEnabled=false;
    // Protege a borda também quando o símbolo do destino ou câmera encosta no limite.
    ctx.save();ctx.beginPath();ctx.rect(x0,y0,w,h);ctx.clip();
    // câmera e jogador
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.strokeRect(Math.round(x0 + camera.x / T * sx) + 0.5, Math.round(y0 + camera.y / T * sy) + 0.5, worldViewW / T * sx, worldViewH / T * sy);
    ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(x0 + player.x / T * sx) - 2, Math.round(y0 + player.y / T * sy) - 2, 4, 4);
    ctx.fillStyle = '#000'; ctx.fillRect(Math.round(x0 + player.x / T * sx) - 1, Math.round(y0 + player.y / T * sy) - 1, 2, 2);
    // canoa (TEMPORÁRIO: CONFIG.MAP_SHOW_CANOE; no futuro só depois de achada ou fabricada). Ícone com 2 px por pixel, por cima de tudo.
    const cn = this.canoePos || this.world.canoe;
    if (CONFIG.MAP_SHOW_CANOE && cn && cn.x !== undefined && this.known(cn.x/T,cn.y/T)) {
      const cx = Math.round(x0 + cn.x / T * sx), cy = Math.round(y0 + cn.y / T * sy), P = 2;
      CANOE_ICON.forEach((row, yy) => [...row].forEach((ch, xx) => { if (ch === '.') return; ctx.fillStyle = ICON_COL[ch]; ctx.fillRect(cx - 9 + xx * P, cy - 5 + yy * P, P, P); }));
    }
    for (const v of this.villages || []) if (v.seen && this.known(v.x/T,v.y/T)) {                 // 6A: vilas já vistas (casinha)
      const cx = Math.round(x0 + v.x / T * sx), cy = Math.round(y0 + v.y / T * sy);
      ctx.fillStyle = '#1a1410'; ctx.fillRect(cx - 4, cy - 1, 9, 6); ctx.fillStyle = '#e8c84a'; ctx.fillRect(cx - 3, cy, 7, 4); ctx.fillStyle = '#c0392b'; ctx.fillRect(cx - 4, cy - 3, 9, 2); ctx.fillRect(cx - 2, cy - 4, 5, 1);
    }
    for (const c of this.caves || []) if (c.seen && this.known(c.x/T,c.y/T)) {                    // 5A: cavernas já visitadas
      const cx = Math.round(x0 + c.x / T * sx), cy = Math.round(y0 + c.y / T * sy);
      ctx.fillStyle = '#1a1410'; ctx.fillRect(cx - 3, cy - 2, 7, 5); ctx.fillStyle = '#8a7058'; ctx.fillRect(cx - 2, cy - 1, 5, 3); ctx.fillStyle = '#1a1410'; ctx.fillRect(cx - 1, cy, 3, 2);
    }
    for (const b of this.bundles || []) {                                // S1: trouxas (onde o jogador morreu)
      const bx = Math.round(x0 + b.x / T * sx), by = Math.round(y0 + b.y / T * sy);
      ctx.fillStyle = '#1a1410'; ctx.fillRect(bx - 3, by - 3, 7, 7); ctx.fillStyle = '#f2d24a'; ctx.fillRect(bx - 2, by - 2, 5, 5);
    }
    // destino marcado (bandeirinha laranja) e cursor
    const wp = this.wp, cu = this.cursor;
    if (wp) { const fx = Math.round(x0 + (wp.tx + 0.5) * sx), fy = Math.round(y0 + (wp.ty + 0.5) * sy); ctx.fillStyle = '#1a1410'; ctx.fillRect(fx - 1, fy - 10, 3, 11); ctx.fillStyle = '#ff9a2a'; ctx.fillRect(fx, fy - 10, 2, 10); ctx.fillRect(fx + 2, fy - 10, 6, 4); ctx.fillStyle = '#1a1410'; ctx.fillRect(fx - 2, fy, 5, 2); }
    if (cu && !this.touch) { const fx = Math.round(x0 + (cu.tx + 0.5) * sx), fy = Math.round(y0 + (cu.ty + 0.5) * sy); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1; ctx.strokeRect(fx - 5.5, fy - 5.5, 11, 11); ctx.beginPath(); ctx.moveTo(fx - 8, fy + 0.5); ctx.lineTo(fx + 8, fy + 0.5); ctx.moveTo(fx + 0.5, fy - 8); ctx.lineTo(fx + 0.5, fy + 8); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle='#d9a066';ctx.lineWidth=1;ctx.strokeRect(x0-.5,y0-.5,w+1,h+1);
    // Cabeçalho e rodapé centralizados no mesmo bloco; o botão Mundo fica junto do título.
    const headerY=y0-21;
    ctx.font='bold 10px monospace';ctx.fillStyle='#ffd9a0';ctx.textAlign='left';
    const heading=this.atlas?'Região '+(this.atlas.active==='C'?'central':this.atlas.active)+' · '+this.atlas.percent(this.atlas.active).toFixed(1).replace('.',',')+'% explorado':this.world.code+' ('+W+'x'+H+' tiles)';
    const worldLabel=panelW<270?'Mundo':'Mundo (Tab)';
    ctx.font='bold 9px monospace';
    const worldW=this.atlas?Math.ceil(ctx.measureText(worldLabel).width)+12:0;
    const worldX=panelX+panelW-worldW;
    ctx.font='bold 10px monospace';ctx.fillText(heading,panelX,headerY+12,Math.max(1,panelW-(this.atlas?worldW+6:0)));
    this.hits={};
    const button=(id,label,bx,by,bw,bh,on=false)=>{
      ctx.fillStyle=on?'rgba(217,160,102,0.9)':'#392d20';ctx.fillRect(bx,by,bw,bh);
      ctx.strokeStyle='#d9a066';ctx.strokeRect(bx+.5,by+.5,bw-1,bh-1);
      ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillStyle=on?'#1a1410':'#f3e9d8';
      ctx.fillText(label,bx+bw/2,by+Math.floor(bh/2)+3,Math.max(1,bw-6));this.hits[id]={x:bx,y:by,w:bw,h:bh};
    };
    if(this.atlas)button('world',worldLabel,worldX,headerY,worldW,16);
    ctx.font='bold 9px monospace';
    const gap=5,full=[`GPS: ${this.gpsOn?'ligado':'desligado'} (G)`,'Limpar destino (X)','Fechar'];
    const widthOf=label=>Math.ceil(ctx.measureText(label).width)+12;
    const sum=labels=>labels.reduce((n,label)=>n+widthOf(label),2*gap);
    const labels=sum(full)<=panelW?full:[`GPS: ${this.gpsOn?'ON':'OFF'}`,'Limpar','Fechar'];
    const widths=labels.map(widthOf);
    if(sum(labels)>panelW){const available=Math.max(3,panelW-2*gap);for(let i=0;i<3;i++)widths[i]=Math.floor(available/3);}
    const total=widths.reduce((n,v)=>n+v,2*gap),by=y0+h+6,bh=16;
    let bx=Math.floor((vw-total)/2);
    ['gps','clear','close'].forEach((id,i)=>{button(id,labels[i],bx,by,widths[i],bh,i===0&&this.gpsOn);bx+=widths[i]+gap;});
    ctx.textAlign='center';ctx.font='9px monospace';
    let ty=by+bh+11;
    this.footerLines=[];
    for(const [lines,color] of [[controlLines,'#c8bfae'],[legendLines,'#a89c88']]){
      ctx.fillStyle=color;
      for(const line of lines){ctx.fillText(line,vw/2,ty,panelW);this.footerLines.push({text:line,y:ty,width:Math.min(panelW,ctx.measureText(line).width)});ty+=lineH;}
    }
    ctx.restore();
  }
}
