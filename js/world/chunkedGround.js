import {wetTile,brackishCorners,drawBrackishTile} from './shoreVisual.js';
import {drawMarineTint} from './marine.js';
import { CONFIG } from '../core/config.js';
import { TERRAIN as TR, WATER_KIND as WK, TILE as T } from './constants.js';
import { blobIndex, drawBlob } from '../engine/autotile.js';

// Chão desenhado em PEDAÇOS (chunks) de CHUNK_TILES x CHUNK_TILES tiles, criados quando aparecem perto
// da câmera e guardados num cache limitado (LRU). Nenhum canvas passa de 512x512 px: funciona em qualquer
// navegador (inclusive iOS, limite 4096x4096) e a memória fica em poucos MB mesmo em mundos grandes.
export class ChunkedGround {
  constructor(world, assets, { chunkTiles = CONFIG.CHUNK_TILES, maxChunks = CONFIG.MAX_CHUNKS } = {}) {
    this.world = world; this.assets = assets;
    this.ct = chunkTiles; this.cs = chunkTiles * T; this.max = maxChunks; this.ceiling = maxChunks;
    this.cols = Math.ceil(world.W / chunkTiles); this.rows = Math.ceil(world.H / chunkTiles);
    this.cache = new Map(); this.built = 0; this.wet = false;     // wet: a Caatinga está na chuva (brotos); troca por estação
  }
  setTide(tide) {
    const active=tide?.active?tide:null,stage=active?.info.stage||0;
    if(this.tide!==active||this.tideStage!==stage){this.tide=active;this.tideStage=stage;this.cache.clear();}
  }
  // chuva na Caatinga: refaz os pedaços (só quando a estação muda de seca para chuva ou o contrário)
  setWet(v) { v = !!v; if (v !== this.wet) { this.wet = v; this.cache.clear(); } }
  // Desenha os tiles [tx0,tx1) x [ty0,ty1) com o canto (tx0,ty0) em (ox,oy) do ctx.
  drawTiles(ctx, tx0, ty0, tx1, ty1, ox, oy) {
    const { world, assets } = this, { W, H } = world, terrain = world.terrain;
    const get = (x, y) => terrain[Math.min(Math.max(y, 0), H - 1) * W + Math.min(Math.max(x, 0), W - 1)];
    // vista da cheia (floodView): a água é a da vista, mas a terra (areia, trilha) de baixo continua a de verdade: só a camada de água muda
    const bt = world.baseTerrain || terrain, getB = (x, y) => bt[Math.min(Math.max(y, 0), H - 1) * W + Math.min(Math.max(x, 0), W - 1)];
    const zn = world.zone, isZn = (x, y) => !!zn && zn[Math.min(Math.max(y, 0), H - 1) * W + Math.min(Math.max(x, 0), W - 1)] === 1;
    const isMangue=(x,y)=>!!world.mangrove&&world.zone?.[Math.min(Math.max(y,0),H-1)*W+Math.min(Math.max(x,0),W-1)]===2;
    const isDirt = (x, y) => getB(x, y) === TR.DIRT && !isZn(x, y) && !isMangue(x,y);          // 0.2.1: trilha dentro da Caatinga não tem contorno de grama (vira terra rachada)
    const isSand = (x, y) => (getB(x, y) === TR.SAND && !isMangue(x,y)) || getB(x, y) === TR.WATER;
    const tide=this.tide;
    const isWater = (x, y) => wetTile(world,tide,Math.min(Math.max(y,0),H-1)*W+Math.min(Math.max(x,0),W-1));
    const hash = (x, y) => (Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) >>> 0;
    for (let y = ty0; y < ty1; y++) for (let x = tx0; x < tx1; x++)
      ctx.drawImage(assets.ground, (hash(x, y) % 3) * T, 0, T, T, ox + (x - tx0) * T, oy + (y - ty0) * T, T, T);
    const cold=world.cold,coldAt=(x,y)=>cold?.[Math.min(H-1,Math.max(0,y))*W+Math.min(W-1,Math.max(0,x))]||0;
    if(cold&&assets.cold_ground)for(let y=ty0;y<ty1;y++)for(let x=tx0;x<tx1;x++){
      const k=coldAt(x,y);if(!k)continue;
      ctx.drawImage(assets.cold_ground,(hash(x,y)%3)*T,(k===1?1:0)*T,T,T,ox+(x-tx0)*T,oy+(y-ty0)*T,T,T);
    }
    // Caatinga (zonas do gerador v3): terra seca por cima da grama, antes da trilha, da areia e da água
    const zone = world.zone, ca = assets.grass_caat, cg = assets.caat_ground;
    if (zone && ca && cg) {
      const isZ = (x, y) => zone[Math.min(Math.max(y, 0), H - 1) * W + Math.min(Math.max(x, 0), W - 1)] === 1, wet = this.wet;
      for (let y = ty0; y < ty1; y++) for (let x = tx0; x < tx1; x++) {
        if (!isZ(x, y)) continue; const dx = ox + (x - tx0) * T, dy = oy + (y - ty0) * T, bi = blobIndex(isZ, x, y), h = hash(x, y);
        if (bi === 46) { const r = wet ? (h % 10 < 7 ? 2 : 0) : (h % 100 < 7 ? 1 : 0); ctx.drawImage(cg, ((h >>> 4) % 3) * T, r * T, T, T, dx, dy, T, T); }   // miolo: variações (seca: algumas rachadas; chuva: brotos)
        else drawBlob(ctx, wet ? ca.wet : ca.dry, bi, dx, dy, T);
        if (getB(x, y) === TR.DIRT) ctx.drawImage(cg, ((h >>> 6) % 3) * T, T, T, T, dx, dy, T, T);       // trilha na Caatinga: terra rachada (distingue do chão em volta)
      }
    }
    if(world.mangrove&&assets.grass_mangrove)for(let y=ty0;y<ty1;y++)for(let x=tx0;x<tx1;x++){
      if(!isMangue(x,y))continue;const dx=ox+(x-tx0)*T,dy=oy+(y-ty0)*T,bi=blobIndex(isMangue,x,y);
      if(bi===46)ctx.drawImage(assets.mangrove_ground,(hash(x,y)%3)*T,0,T,T,dx,dy,T,T);
      else drawBlob(ctx,assets.grass_mangrove,bi,dx,dy,T);
    }
    const wk = world.waterKind;
    const layers = [[cold&&assets.cold_dirt||assets.grass_dirt,isDirt],[cold&&assets.cold_sand||assets.grass_sand,isSand],[cold&&assets.cold_water||assets.sand_water,isWater]];
    const drawSnow=()=>{if(!cold||!assets.cold_blobs)return;
      for(const [level,row] of [[3,2],[4,3]]){
        const inLayer=(x,y)=>coldAt(x,y)>=level&&getB(x,y)!==TR.DIRT&&getB(x,y)!==TR.WATER;
        for(let y=ty0;y<ty1;y++)for(let x=tx0;x<tx1;x++){
          if(!inLayer(x,y))continue;const dx=ox+(x-tx0)*T,dy=oy+(y-ty0)*T,bi=blobIndex(inLayer,x,y);
          if(bi===46)ctx.drawImage(assets.cold_ground,(hash(x,y)%3)*T,row*T,T,T,dx,dy,T,T);
          else drawBlob(ctx,assets.cold_blobs[row],bi,dx,dy,T);
        }
      }
    };
    for (const [sheet, isB] of layers){
      if(isB===isWater)drawSnow();
      for (let y = ty0; y < ty1; y++) for (let x = tx0; x < tx1; x++) {
        if (!isB(x, y)) continue;
        // vau: mesma forma da água, desenhada com a folha mais clara (água rasa: dá para ver o leito)
        const i=y*W+x,idx=blobIndex(isB,x,y),dx=ox+(x-tx0)*T,dy=oy+(y-ty0)*T;
        const sh=isB===isWater&&wk?.[i]===WK.FORD&&assets.sand_water_shallow?assets.sand_water_shallow:sheet;
        if(isB===isWater&&world.brackishShade&&wk?.[i]!==WK.FORD){
          const corners=brackishCorners(world,tide,x,y);
          if(corners.some(Boolean)){drawBrackishTile(ctx,assets.sand_water,idx,dx,dy,corners,assets.sand_water_brackish?.[tide?.flooded(i)?4:world.brackishShade[i]]);continue;}
        }
        drawBlob(ctx,sh,idx,dx,dy,T);
      }
    }
    drawMarineTint(ctx,this.marine,tx0,ty0,tx1,ty1,ox,oy);
  }
  build(cx, cy) {
    const c = document.createElement('canvas'); c.width = this.cs; c.height = this.cs;
    const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
    const tx0 = cx * this.ct, ty0 = cy * this.ct;
    this.drawTiles(ctx, tx0, ty0, Math.min(tx0 + this.ct, this.world.W), Math.min(ty0 + this.ct, this.world.H), 0, 0);
    this.built++; return c;
  }
  get(cx, cy) {
    const k = cy * this.cols + cx; let c = this.cache.get(k);
    if (c) { this.cache.delete(k); this.cache.set(k, c); return c; }          // marca como usado recentemente
    c = this.build(cx, cy); this.cache.set(k, c);
    while (this.cache.size > this.max) this.cache.delete(this.cache.keys().next().value);
    return c;
  }
  range(camX, camY, vw, vh, margin = 0) {
    return {
      c0: Math.max(0, Math.floor((camX - margin) / this.cs)), c1: Math.min(this.cols - 1, Math.floor((camX + vw - 1 + margin) / this.cs)),
      r0: Math.max(0, Math.floor((camY - margin) / this.cs)), r1: Math.min(this.rows - 1, Math.floor((camY + vh - 1 + margin) / this.cs)),
    };
  }
  // O cache acompanha a janela e zoom: reserva a faixa vizinha sem manter
  // dezenas de canvases numa tela pequena. Nunca expulsa tiles visíveis
  // por causa de prefetch (inclusive em monitores grandes).
  fitBudget(camX,camY,vw,vh) {
    const count=r=>Math.max(0,r.c1-r.c0+1)*Math.max(0,r.r1-r.r0+1);
    const visible=count(this.range(camX,camY,vw,vh)),nearby=count(this.range(camX,camY,vw,vh,this.cs));
    this.max=Math.max(visible,Math.min(this.ceiling,Math.max(12,nearby)));
    while(this.cache.size>this.max)this.cache.delete(this.cache.keys().next().value);
  }
  // ctx já deve estar transladado por (-camX, -camY)
  draw(ctx, camX, camY, vw, vh) {
    this.fitBudget(camX,camY,vw,vh);
    const { c0, c1, r0, r1 } = this.range(camX, camY, vw, vh);
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) ctx.drawImage(this.get(c, r), c * this.cs, r * this.cs);
  }
  // Constrói no máximo 1 pedaço por quadro na faixa ao redor da tela, para não travar ao andar.
  prefetch(camX, camY, vw, vh) {
    this.fitBudget(camX,camY,vw,vh);
    const { c0, c1, r0, r1 } = this.range(camX, camY, vw, vh, this.cs);
    if(this.cache.size>=this.max){
      // Só libera espaço se houver um pedaço fora da faixa vizinha.
      let outside;for(const key of this.cache.keys()){const x=key%this.cols,y=Math.floor(key/this.cols);if(x<c0||x>c1||y<r0||y>r1){outside=key;break;}}
      if(outside===undefined)return;
      // Retira apenas se for realmente necessário construir outro pedaço.
      for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)if(!this.cache.has(r*this.cols+c)){this.cache.delete(outside);this.get(c,r);return;}
      return;
    }
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++)
      if (!this.cache.has(r * this.cols + c)) { this.get(c, r); return; }
  }
}
