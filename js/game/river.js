import { CONFIG } from '../core/config.js';
// Correnteza na partida: nível do rio (estação + chuva com atraso), empurrão em quem nada/anda no rio e na canoa,
// fundo do mar puxando para longe, cheia alagando a margem (mata a roça; vira chão batido) e o visual (barrento, espuma).
import { TILE as TS, TERRAIN as TR, WATER_KIND as WK } from '../world/constants.js';
import { CURRENT, FLOW, computeCurrent, riverLevel, floodView } from '../world/current.js';
import { ChunkedGround } from '../world/chunkedGround.js';
import { WaterAnimator } from '../world/waterAnim.js';
import { DEPTH } from '../world/depth.js';

const OFFSHORE = 10;   // px/s: no fundo do mar, a água puxa para longe da ilha
const FLOOD_IN = 3, FLOOD_OUT = 5;   // s: a cheia sobe em 3 s e recua em 5 s (fusão do chão e da água animada)

export class RiverMixin {
  initRiver() {
    const c = computeCurrent(this.world, this.depth); this.cur = c; this.ringSet = new Set(c.ring);
    this.river = { level: 1, flooded: false, strongT: 0 };
    this.boat.currentAt = (x, y) => this.currentAt(x, y, true);
  }
  riverStep() {
    const w = this.weather, st = w.now ? w.now.state : 'clear', lv = riverLevel(this.clock.info.season, w.wet, st), r = this.river, was = r.flooded;
    r.level = lv; r.flooded = !this.cave && lv >= CURRENT.FLOOD;
    if (r.flooded !== was) r.msg = r.flooded ? 'O rio encheu: a margem alagou.' : 'O rio baixou.';   // espera a vez: não apaga outro aviso
    if (r.msg && !this.state.toast) { this.toast(r.msg, 3); r.msg = null; }
  }
  // vetor da correnteza (px/s) num ponto. boat=true: a canoa sente a corrente cheia (sem atrito com o fundo)
  currentAt(x, y, boat = false) {
    const w = this.world, tx = Math.floor(x / TS), ty = Math.floor((y - 1) / TS); if (!w.waterKind || tx < 0 || ty < 0 || tx >= w.W || ty >= w.H || this.cave) return [0, 0];
    const i = ty * w.W + tx, b = this.cur.base[i], f = w.flow ? w.flow[i] : 0;
    if (b > 0 && f) { const s = b * this.river.level * CURRENT.SPEED * (boat ? 1.1 : 1), [dx, dy] = FLOW[f - 1], L = Math.hypot(dx, dy); return [dx / L * s, dy / L * s]; }
    if (!boat && w.waterKind[i] === WK.SEA && this.depth[i] >= DEPTH.DEEP) {   // mar fundo: puxa para onde fica mais fundo
      let gx = 0, gy = 0; for (const [dx, dy] of FLOW) { const nx = tx + dx, ny = ty + dy; if (nx < 0 || ny < 0 || nx >= w.W || ny >= w.H) { gx += dx; gy += dy; continue; } gx += dx * (this.depth[ny * w.W + nx] - this.depth[i]); gy += dy * (this.depth[ny * w.W + nx] - this.depth[i]); }
      const L = Math.hypot(gx, gy); if (L > 0) return [gx / L * OFFSHORE, gy / L * OFFSHORE];
    }
    return [0, 0];
  }
  // empurra quem está na água; devolve a "carga" para o gasto de energia (nadar contra a corrente cansa mais)
  pushPlayer(dt, mvx, mvy) {
    const p = this.player; if (!p.wading && !p.swimming) return 1;
    let [cx, cy] = this.currentAt(p.x, p.y); if (!cx && !cy) return 1;
    if (p.swimming) { const m = p.def?.talent?.swimCurrent ?? 1; cx *= m; cy *= m; }
    if (p.wading && !p.swimming) { cx *= 0.5; cy *= 0.5; }                      // em pé, segura melhor
    const q = this.agentPhysics?.bodies.has(p) ? this.agentPhysics.move(p,p.x,p.y,CONFIG.PLAYER.FOOT_W,CONFIG.PLAYER.FOOT_H,cx*dt,cy*dt) : this.collision.moveFoot(p.x, p.y, CONFIG.PLAYER.FOOT_W, CONFIG.PLAYER.FOOT_H, cx * dt, cy * dt); p.x = q.x; p.y = q.y;
    const sp = Math.hypot(cx, cy), r = this.river; if (sp > 26 && (r.strongT -= dt) <= 0) { r.strongT = 6; this.toast('A correnteza está forte!', 2); }
    const mv = Math.hypot(mvx, mvy); if (!mv || !p.swimming) return 1;
    const against = -(mvx * cx + mvy * cy) / (mv * sp); return against > 0 ? 1 + Math.min(1, against * sp / 32) : 1;   // até 2x contra a corredeira
  }
  // ---- cheia como PARTE DO RIO ----
  // A margem alagada deixa de ser um sprite parado por cima do chão: vira água do rio. Uma "vista da cheia" (floodView) refaz o chão com a margem como
  // água (a faixa de areia entre o rio e a cheia some) e uma segunda água animada anda no sentido do rio vizinho, mais devagar, com o mesmo barro do rio.
  // Só visual: colisão, profundidade, roça e save continuam os de sempre (ringSet).
  floodReady() { return CONFIG.FLOOD_AS_RIVER !== false && !!this.world.waterKind && !!this.world.flow && this.ringSet.size > 0; }
  ensureFloodView() {
    if (this._fv) return this._fv;
    const fv = floodView(this.world, this.ringSet, this.cur.base, this.depth);
    this._fv = fv; this.floodGround = new ChunkedGround(fv, this.assets); this.floodGround.setWet(!!this.caatWet); this.floodGround.marine=this.marine; this.waterF = new WaterAnimator(fv, this.assets); this.waterF.setMarine(this.marine,this.water.tex.marine); this.waterF.setEnabled(this.water.enabled);
    this.syncTideVisual?.();
    return fv;
  }
  // quanto da cheia já está visível (0..1): sobe e baixa aos poucos
  floodFade(dt) {
    const on = !!(this.river && this.river.flooded && !this.cave && this.floodReady()); if (on) this.ensureFloodView();
    const f = this._fa || 0; this._fa = on ? Math.min(1, f + dt / FLOOD_IN) : Math.max(0, f - dt / FLOOD_OUT);
    if(f>0&&this._fa===0&&this.floodGround)this.floodGround.cache.clear(); // devolve canvases da cheia quando a fusão termina
  }
  floodPrefetch(camX, camY, vw, vh) { if (this._fv && (this._fa > 0 || (this.river && this.river.flooded)) && !this.cave) this.floodGround.prefetch(camX, camY, vw, vh); }
  drawFloodGround(ctx, camX, camY, vw, vh, fa) { ctx.save(); if (fa < 1) ctx.globalAlpha = fa; this.floodGround.draw(ctx, camX, camY, vw, vh); ctx.restore(); }
  muddyLevel() { return Math.max(0, Math.min(0.32, (this.river.level - 1.1) * 0.5)); }
  // água animada: normal, ou a da vista da cheia (e, enquanto a cheia sobe ou recua, as duas em fusão)
  drawWaters(ctx, camX, camY, vw, vh, fa) {
    const w = this.water; w.mud = this.muddyLevel();
    if (!(fa > 0) || !this.waterF) { w.draw(ctx, camX, camY, vw, vh, this.time); return; }
    const f = this.waterF; f.mud = w.mud; f.windOff = w.windOff; f.enabled = w.enabled; f.layers = w.layers;
    if (fa < 1) w.draw(ctx, camX, camY, vw, vh, this.time, { alpha: 1 - fa });
    f.draw(ctx, camX, camY, vw, vh, this.time, { alpha: fa });
  }
  // cheia: tile de margem alagado?
  floodedAt(i) { return this.river && this.river.flooded && this.ringSet.has(i); }
  // margem alagada: a peça vem dos vizinhos (N, L, S, O): a água CONTINUA onde o vizinho é rio ou outra margem alagada, e TERMINA em margem onde é chão
  floodSides(tx, ty) {
    const w = this.world, wet = (x, y) => { if (x < 0 || y < 0 || x >= w.W || y >= w.H) return true; const j = y * w.W + x; return w.terrain[j] === TR.WATER || this.ringSet.has(j); };
    return (wet(tx, ty - 1) ? 'N' : '') + (wet(tx + 1, ty) ? 'E' : '') + (wet(tx, ty + 1) ? 'S' : '') + (wet(tx - 1, ty) ? 'W' : '');
  }
  // diagonais de chão: nos 4 lados a água continua, mas uma diagonal é chão → peça de CANTO INTERNO (o canto indicado é o que é chão)
  floodCorner(tx, ty) {
    const w = this.world, wet = (x, y) => { if (x < 0 || y < 0 || x >= w.W || y >= w.H) return true; const j = y * w.W + x; return w.terrain[j] === TR.WATER || this.ringSet.has(j); };
    const dry = [['NW', -1, -1], ['NE', 1, -1], ['SE', 1, 1], ['SW', -1, 1]].filter(([, dx, dy]) => !wet(tx + dx, ty + dy)); return dry.length === 1 ? dry[0][0] : null;   // só 1 diagonal seca; com 2 ou mais, a peça cheia (não há canto duplo)
  }
  drawFlooded(ctx, tx, ty, i) {
    const T = TS, s = this.floodSides(tx, ty), cn = s === 'NESW' ? this.floodCorner(tx, ty) : null, im0 = cn ? this.assets[`floodc_${cn}`] : null;
    if (im0) { ctx.drawImage(im0, tx * T, ty * T); return; }
    const key = s === 'NESW' ? `full_${(Math.floor(this.time * 1.2) + tx + ty) % 2}` : s || '-', im = this.assets[`flood_${key}`];
    if (im) { ctx.drawImage(im, tx * T, ty * T); return; }
    ctx.fillStyle = 'rgba(88,104,86,0.62)'; ctx.fillRect(tx * T, ty * T, T, T);                       // sem a peça: o bloco antigo
  }
  drawRiver(ctx, camX, camY, vw, vh) {
    if (this.cave || !this.world.waterKind) return; const w = this.world, T = TS, r = this.river, t = this.time;   // mundos do gerador v1 não têm tipo de água
    const x0 = Math.max(0, Math.floor(camX / T)), y0 = Math.max(0, Math.floor(camY / T)), x1 = Math.min(w.W - 1, Math.floor((camX + vw) / T)), y1 = Math.min(w.H - 1, Math.floor((camY + vh) / T));
    if (r.flooded && this.floodReady()) this.ensureFloodView();
    const muddy = this.muddyLevel(), asRiver = !!this._fv && CONFIG.FLOOD_AS_RIVER !== false;   // asRiver: o chão e a água da vista da cheia já desenham a margem alagada
    const mudHere = !(this.water.enabled && this.water.mask);                                   // com a água animada ligada o barro vai por ela (recortado pela água); sem ela, o bloco antigo
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const i = ty * w.W + tx, k = w.waterKind[i];
      if (this.ringSet.has(i) && (r.flooded || (asRiver && this._fa > 0))) { if (!asRiver) this.drawFlooded(ctx, tx, ty, i); continue; }
      if (k !== WK.RIVER && k !== WK.FORD) continue;
      if (mudHere && muddy > 0.02) { ctx.fillStyle = `rgba(122,92,52,${muddy.toFixed(2)})`; ctx.fillRect(tx * T, ty * T, T, T); }
      if (this.cur.rapid[i]) {                                                    // corredeira: espuma andando no sentido da água
        const [dx, dy] = FLOW[(w.flow[i] || 1) - 1], ph = (t * this.river.level * 1.6) % 1; ctx.fillStyle = 'rgba(245,252,255,0.75)';
        for (let n = 0; n < 4; n++) { const u = (ph + n * 0.25) % 1, ox = 6 + ((n * 11 + tx * 5) % 20), oy = 6 + ((n * 7 + ty * 3) % 20);
          ctx.fillRect(Math.round(tx * T + ox + dx * u * 10), Math.round(ty * T + oy + dy * u * 10), 2, 1); }
      }
    }
  }
}
