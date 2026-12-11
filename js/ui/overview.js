import {WorldAtlasView,exploredCanvas} from './worldAtlas.js';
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
    g.fillStyle = '#d83030';
    for (const p of world.pois) g.fillRect(p.tx - 1, p.ty - 1, 3, 3);
    this.baseCanvas=c;this.canvas=c;this.atlas=atlas?.enabled?atlas:null;this.mode='local';
    if(this.atlas){this.worldView=new WorldAtlasView(this.atlas);this.canvas=document.createElement('canvas');this.canvas.width=W;this.canvas.height=H;this._mapRevision=-1;this.refreshChart();}

  }
  refreshChart(){
    if(!this.atlas||this._mapRevision===this.atlas.revision)return;
    const g=this.canvas.getContext('2d');g.clearRect(0,0,this.world.W,this.world.H);g.drawImage(this.baseCanvas,0,0);
    g.imageSmoothingEnabled=false;g.drawImage(exploredCanvas(this.atlas.charts[this.atlas.active],{mask:true,id:this.atlas.active}),0,0,this.world.W,this.world.H);this._mapRevision=this.atlas.revision;
  }
  known(tx,ty){return !this.atlas||this.atlas.discovered(tx,ty);}
  toggleMode(){if(!this.atlas)return false;this.mode=this.mode==='local'?'world':'local';this.hits=null;this.layout=null;return true;}
  toggle() { this.open = !this.open; if (this.open) {this.cursor = null;this.mode='local';} }
  // tile do mapa sob (x, y) em coordenadas lógicas, ou null se fora do desenho do mapa (usa o layout do último quadro)
  tileAt(x, y) { if(this.mode==='world')return null;const L = this.layout; if (!L || x < L.x0 || y < L.y0 || x >= L.x0 + L.w || y >= L.y0 + L.h) return null;
    return { tx: Math.max(0, Math.min(this.world.W - 1, Math.floor((x - L.x0) / L.s))), ty: Math.max(0, Math.min(this.world.H - 1, Math.floor((y - L.y0) / L.s))) }; }
  draw(ctx, vw, vh, player, camera, worldViewW = vw, worldViewH = vh) {
    if(this.mode==='world'&&this.worldView){this.hits=this.worldView.draw(ctx,vw,vh,player);this.layout=null;return;}
    this.refreshChart();
    // 0.2.1: faixa de cima (título) e de baixo (botões + 2 linhas de legenda) reservadas: nada sai da tela e o aviso do navegador em tela cheia não cobre o título
    const { W, H } = this.world, TOP = 24, BOT = 58, fit = Math.min((vh - TOP - BOT) / H,(vw-12)/W);
    const s = fit >= 1 ? Math.floor(fit * 2) / 2 : fit;                  // mundos grandes encolhem para caber na tela
    const w = Math.round(W * s), h = Math.round(H * s), x0 = Math.round((vw - w) / 2), y0 = TOP + Math.max(0, Math.round((vh - TOP - BOT - h) / 2));
    this.layout = { x0, y0, w, h, s };
    ctx.fillStyle = 'rgba(8,12,10,0.88)'; ctx.fillRect(0, 0, vw, vh);
    ctx.imageSmoothingEnabled = s < 1; ctx.drawImage(this.canvas, x0, y0, w, h); ctx.imageSmoothingEnabled = false;
    ctx.strokeStyle = '#d9a066'; ctx.lineWidth = 1; ctx.strokeRect(x0 - 0.5, y0 - 0.5, w + 1, h + 1);
    // câmera e jogador
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.strokeRect(Math.round(x0 + camera.x / T * s) + 0.5, Math.round(y0 + camera.y / T * s) + 0.5, worldViewW / T * s, worldViewH / T * s);
    ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(x0 + player.x / T * s) - 2, Math.round(y0 + player.y / T * s) - 2, 4, 4);
    ctx.fillStyle = '#000'; ctx.fillRect(Math.round(x0 + player.x / T * s) - 1, Math.round(y0 + player.y / T * s) - 1, 2, 2);
    // canoa (TEMPORÁRIO: CONFIG.MAP_SHOW_CANOE; no futuro só depois de achada ou fabricada). Ícone com 2 px por pixel, por cima de tudo.
    const cn = this.canoePos || this.world.canoe;
    if (CONFIG.MAP_SHOW_CANOE && cn && cn.x !== undefined && this.known(cn.x/T,cn.y/T)) {
      const cx = Math.round(x0 + cn.x / T * s), cy = Math.round(y0 + cn.y / T * s), P = 2;
      CANOE_ICON.forEach((row, yy) => [...row].forEach((ch, xx) => { if (ch === '.') return; ctx.fillStyle = ICON_COL[ch]; ctx.fillRect(cx - 9 + xx * P, cy - 5 + yy * P, P, P); }));
    }
    for (const v of this.villages || []) if (v.seen && this.known(v.x/T,v.y/T)) {                 // 6A: vilas já vistas (casinha)
      const cx = Math.round(x0 + v.x / T * s), cy = Math.round(y0 + v.y / T * s);
      ctx.fillStyle = '#1a1410'; ctx.fillRect(cx - 4, cy - 1, 9, 6); ctx.fillStyle = '#e8c84a'; ctx.fillRect(cx - 3, cy, 7, 4); ctx.fillStyle = '#c0392b'; ctx.fillRect(cx - 4, cy - 3, 9, 2); ctx.fillRect(cx - 2, cy - 4, 5, 1);
    }
    for (const c of this.caves || []) if (c.seen && this.known(c.x/T,c.y/T)) {                    // 5A: cavernas já visitadas
      const cx = Math.round(x0 + c.x / T * s), cy = Math.round(y0 + c.y / T * s);
      ctx.fillStyle = '#1a1410'; ctx.fillRect(cx - 3, cy - 2, 7, 5); ctx.fillStyle = '#8a7058'; ctx.fillRect(cx - 2, cy - 1, 5, 3); ctx.fillStyle = '#1a1410'; ctx.fillRect(cx - 1, cy, 3, 2);
    }
    for (const b of this.bundles || []) {                                // S1: trouxas (onde o jogador morreu)
      const bx = Math.round(x0 + b.x / T * s), by = Math.round(y0 + b.y / T * s);
      ctx.fillStyle = '#1a1410'; ctx.fillRect(bx - 3, by - 3, 7, 7); ctx.fillStyle = '#f2d24a'; ctx.fillRect(bx - 2, by - 2, 5, 5);
    }
    // destino marcado (bandeirinha laranja) e cursor
    const wp = this.wp, cu = this.cursor;
    if (wp) { const fx = Math.round(x0 + (wp.tx + 0.5) * s), fy = Math.round(y0 + (wp.ty + 0.5) * s); ctx.fillStyle = '#1a1410'; ctx.fillRect(fx - 1, fy - 10, 3, 11); ctx.fillStyle = '#ff9a2a'; ctx.fillRect(fx, fy - 10, 2, 10); ctx.fillRect(fx + 2, fy - 10, 6, 4); ctx.fillStyle = '#1a1410'; ctx.fillRect(fx - 2, fy, 5, 2); }
    if (cu && !this.touch) { const fx = Math.round(x0 + (cu.tx + 0.5) * s), fy = Math.round(y0 + (cu.ty + 0.5) * s); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1; ctx.strokeRect(fx - 5.5, fy - 5.5, 11, 11); ctx.beginPath(); ctx.moveTo(fx - 8, fy + 0.5); ctx.lineTo(fx + 8, fy + 0.5); ctx.moveTo(fx + 0.5, fy - 8); ctx.lineTo(fx + 0.5, fy + 8); ctx.stroke(); }
    // botões: GPS ligado/desligado, limpar destino, fechar (clicáveis)
    const by = y0 + h + 6; ctx.font = 'bold 9px monospace';
    const btn = (label, bx, on) => { const bw = Math.ceil(ctx.measureText(label).width) + 12; ctx.fillStyle = on ? 'rgba(217,160,102,0.9)' : 'rgba(60,46,32,0.95)'; ctx.fillRect(bx, by, bw, 14); ctx.strokeStyle = '#d9a066'; ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, 13); ctx.fillStyle = on ? '#1a1410' : '#f3e9d8'; ctx.fillText(label, bx + 6, by + 10); return { x: bx, y: by, w: bw, h: 14 }; };
    const labels=vw<310?[`GPS: ${this.gpsOn?'ON':'OFF'}`,'Limpar','Fechar']:[`GPS: ${this.gpsOn?'ligado':'desligado'} (G)`,'Limpar destino (X)','Fechar'];
    const total=labels.reduce((n,label)=>n+Math.ceil(ctx.measureText(label).width)+12,12);
    const bx=Math.max(4,Math.round((vw-total)/2));const g1=btn(labels[0],bx,this.gpsOn),g2=btn(labels[1],bx+g1.w+6,false),g3=btn(labels[2],bx+g1.w+g2.w+12,false);
    this.hits = { gps: g1, clear: g2, close: g3 };
    if(this.atlas){
      const label='Mundo (Tab)',bw=82,bx=vw-bw-5,yy=3;
      ctx.fillStyle='#392d20';ctx.fillRect(bx,yy,bw,15);ctx.strokeStyle='#d9a066';ctx.strokeRect(bx+.5,yy+.5,bw-1,14);ctx.fillStyle='#f3e9d8';ctx.font='bold 9px monospace';ctx.fillText(label,bx+5,yy+11);this.hits.world={x:bx,y:yy,w:bw,h:15};
    }
    ctx.font = 'bold 10px monospace'; ctx.fillStyle = '#ffd9a0';
    ctx.fillText(this.atlas?'Região '+(this.atlas.active==='C'?'central':this.atlas.active)+' · '+this.atlas.percent(this.atlas.active).toFixed(1).replace('.',',')+'% explorado':this.world.code+' ('+W+'x'+H+' tiles)', Math.max(5,x0), y0 - 6, this.atlas?Math.max(50,vw-92-Math.max(5,x0)):vw-10);
    ctx.fillStyle = '#c8bfae'; ctx.font = '9px monospace';
    ctx.fillText(this.touch ? 'Toque no mapa para marcar o destino' : 'Clique, ou setas + E: marcar o destino   M / Esc: fechar   K: copiar código', Math.max(4,x0), y0 + h + 28,vw-8);
    ctx.fillText((this.atlas?'nuvens: desconhecido | ':'')+'ponto vermelho: lugar | azul-claro: vau | ocre: Caatinga' + (this.world.cold?' | branco: neve':'') + (this.bundles && this.bundles.length ? ' | amarelo: trouxa' : ''), Math.max(4,x0), y0 + h + 39,vw-8);
  }
}
