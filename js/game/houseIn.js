// Casa por dentro (nível 1) + estilos por povo.
// Estilos: 'quilombola' (taipa, a casa que já existia), 'indigena' (oca), 'ribeirinho' (palafita).
//   oca: fogueira DENTRO é permitida; sem janela (escura de dia); esquenta mais.
//   palafita: só monta perto da água; a canoa pode ficar amarrada na escadinha (atracadouro).
//   taipa: janela; luz de dia.
// A cena de dentro usa a mesma multicena da caverna (this.cave = cena ativa; sc.isHouse = true): clima, fauna e água já ficam de fora.
// Cômodo: 9 x 7 tiles (parede do fundo, laterais finas, parede de baixo com porta no meio), interior por peças (assets/home/in_<estilo>.png).
// Save: homes[].style e homes[].inside (móveis de dentro: [{type, x, y}] em delta próprio); scene: { house: id }.
import { TILE as TS } from '../world/constants.js';
import { Camera } from '../engine/camera.js';
import { CollisionWorld } from '../engine/collision.js';
import { ObjectIndex } from '../engine/objectIndex.js';
import { WorldDelta } from '../save/worldState.js';
import { lightAt } from '../data/calendar.js';

// cor (multiplicada) do piso de cada estilo: separa o piso da parede, que tinha o mesmo tom
export const HOUSE_FLOOR_TINT = { quilombola: [184, 168, 168], indigena: [230, 224, 220], ribeirinho: [200, 184, 174] };
export const HOUSE_IN = { W: 9, H: 7, BACK: 48, RES_PER_H: 5, DOOR_X: 4 };
export const STYLES = {
  quilombola: { label: 'Casa de taipa',  kit: 'kit_casa',      type: 'casa',     stage1: 'casa_1',     window: 1, fireInside: false, water: false },
  indigena:   { label: 'Oca',            kit: 'kit_oca',       type: 'oca_4',    stage1: 'oca_1',      window: 0, fireInside: true,  water: false },
  ribeirinho: { label: 'Palafita',       kit: 'kit_palafita',  type: 'palafita_4', stage1: 'palafita_1', window: 1, fireInside: false, water: true },
};
export const STYLE_OF_TYPE = { casa_1: 'quilombola', casa_2: 'quilombola', casa_3: 'quilombola', casa: 'quilombola',
  oca_1: 'indigena', oca_2: 'indigena', oca_3: 'indigena', oca_4: 'indigena',
  palafita_1: 'ribeirinho', palafita_2: 'ribeirinho', palafita_3: 'ribeirinho', palafita_4: 'ribeirinho',
  casa_n2: 'quilombola', casa_n3: 'quilombola', casa_n4: 'quilombola', oca_n2: 'indigena', oca_n3: 'indigena', oca_n4: 'indigena',
  palafita_n2: 'ribeirinho', palafita_n3: 'ribeirinho', palafita_n4: 'ribeirinho' };
export const FINISHED = new Set(['casa', 'oca_4', 'palafita_4', 'casa_n2', 'casa_n3', 'casa_n4', 'oca_n2', 'oca_n3', 'oca_n4', 'palafita_n2', 'palafita_n3', 'palafita_n4']);
// Casas e vilas: nível de cada casa pronta e o prefixo dos sprites de cada povo
export const PREFIX = { quilombola: 'casa', indigena: 'oca', ribeirinho: 'palafita' };
export function houseLevel(type) { const m = /_n([234])$/.exec(type); return m ? +m[1] : FINISHED.has(type) ? 1 : 0; }
// o que pode ser montado dentro (fogueira só na oca)
export const INSIDE_OK = new Set(['cama', 'bau', 'bancada', 'torch_wall', 'fogao', 'rede', 'jirau', 'talha']);

// mapa do cômodo: 1 = parede/fora, 0 = chão. Parede de baixo na linha H-1 com a porta (DOOR_X); fundo nas linhas 0..1 (alta).
//   nível 1: 9x7, 1 cômodo   nível 2+: 15x7, 2 cômodos (parede no meio, x = 7, com passagem embaixo)
//   andar de cima (upper): 9x7 sem porta; a escada fica no canto
export function houseMap(level = 1, upper = false) {
  const { H, DOOR_X } = HOUSE_IN, W = !upper && level >= 2 ? 15 : HOUSE_IN.W, wall = new Uint8Array(W * H), mid = level >= 2 && !upper ? 7 : -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) wall[y * W + x] = (y < 2 || x === 0 || x === W - 1 || y === H - 1 || (x === mid && y < H - 3)) ? 1 : 0;
  if (!upper) wall[(H - 1) * W + DOOR_X] = 0;                             // vão da porta
  const map = { W, H, wall, mid, upper, level, door: upper ? null : { tx: DOOR_X, ty: H - 1 }, start: upper ? { x: 6 * TS + 16, y: 3 * TS + 26 } : { x: DOOR_X * TS + 16, y: (H - 2) * TS + 26 } };
  map.at = (tx, ty) => (tx < 0 || ty < 0 || tx >= W || ty >= H || wall[ty * W + tx]) ? 4 : 1;
  return map;
}

export class HouseInMixin {
  // ---- estilo da casa (escolha ao montar a base) ----
  defaultStyle() { return /^explorer/.test(this.player.characterId) ? 'quilombola' : 'indigena'; }
  houseStyle(h) { return h.style || STYLE_OF_TYPE[h.type] || 'quilombola'; }
  isFinishedHouse(h) { return FINISHED.has(h.type); }
  // ---- entrar / sair ----
  buildHouseScene(h, upper = false) {
    this.houseScenes ||= {}; const key = upper ? h.id + ':cima' : h.id; if (this.houseScenes[key]) return this.houseScenes[key];
    const level = houseLevel(h.type), map = houseMap(level, upper), T = TS, delta = new WorldDelta((upper ? h.upDelta : h.insideDelta) || null), objects = [];
    for (const a of delta.added) { const w = this.makeObject(a); w.id = a.id || `+${a.type}:${a.x}:${a.y}`; objects.push(w); }
    if (!upper) { const door = this.makeObject({ type: 'porta_casa', x: map.door.tx * T + 16, y: (map.door.ty + 1) * T - 2 }); door.id = `h${h.id}:porta`; door.isHouseDoor = true; objects.push(door); }
    if (level >= 3) { const st = this.makeObject(upper ? { type: 'escada_desce', x: 2 * T + 16, y: 3 * T + 24 } : { type: 'escada_casa', x: (map.W - 2) * T + 16, y: 3 * T + 30 });
      st.id = `h${h.id}:escada${upper ? 'd' : 's'}`; st.isStair = upper ? 'down' : 'up'; objects.push(st); }
    objects.sort((a, b) => a.sortY - b.sortY || a.x - b.x);
    const collision = new CollisionWorld(map.W * T, map.H * T);
    for (let y = 0; y < map.H; y++) for (let x = 0; x < map.W; x++) if (map.wall[y * map.W + x]) collision.add({ x: x * T, y: y * T, w: T, h: T }, 'wall');
    for (const o of objects) if (o.collider) o._crect = collision.add(o.collider, o);
    const sc = { id: upper ? `casa:${h.id}:cima` : `casa:${h.id}`, upper, isHouse: true, home: h, style: this.houseStyle(h), map, delta, allIds: new Set(), objects,
      index: new ObjectIndex(objects.slice()), collision, camera: new Camera(map.W * T, map.H * T), bats: [], tiles: null };
    this.houseScenes[key] = sc; if (upper) h.upScene = sc; else h.scene = sc;
    this.swapScene(sc);                                                       // o que pertence a esta casa: fogo/fogão, trouxas
    for (const f of this.fires.list) if (f.scene === sc.id && !f.obj) this.attachFire(f);
    for (const b of this.bundles) if (b.cave === sc.id && !b.obj) b.obj = this.addObject({ type: 'trouxa', x: b.x, y: b.y }, `trouxa:${b.id}`);
    this.swapScene(null);
    // homes montados DENTRO desta casa (cama, baú...): ficam em this.homes com .inHouse = h.id
    for (const hh of this.homes) if (hh.inHouse === sc.id.slice(5) && !hh.obj) { this.swapScene(sc); hh.obj = this.addObject({ type: hh.type, x: hh.x, y: hh.y }, `casa:${hh.id}`); hh.obj.home = hh; this.swapScene(null); }
    return sc;
  }
  enterHouse(h, at = null) {
    if (this.cave) return false;
    const sc = this.buildHouseScene(h); this._entranceBack = { x: h.x, y: h.y + 22 }; this.swapScene(sc);
    const p = this.player, s = at && this.footFreeOnLand(at.x, at.y) ? at : sc.map.start; p.x = s.x; p.y = s.y; p.facing = 'up'; p.swing = null; p.wading = false;
    this.placing = null; this.menu.close(); this.interaction.target = null;
    this.camera.snapTo(...this.camTarget(), this.renderer.width, this.renderer.height);
    if (!at) this.toast(`${STYLES[sc.style].label}. Aqui dentro o tempo não te pega.`, 2.5);
    return true;
  }
  // escada: troca de cena entre o térreo e o andar de cima (as duas são da mesma casa)
  useStair(dir) {
    const h = this.cave.home, sc = this.buildHouseScene(h, dir === 'up'); this.swapScene(sc); const p = this.player;
    if (dir === 'up') { p.x = 3 * TS + 16; p.y = 3 * TS + 30; } else { p.x = (sc.map.W - 3) * TS + 16; p.y = 4 * TS + 10; } p.facing = 'down';
    this.interaction.target = null; this.camera.snapTo(...this.camTarget(), this.renderer.width, this.renderer.height);
    this.toast(dir === 'up' ? 'Andar de cima.' : 'Térreo.', 1.2); return true;
  }
  // a casa mudou de nível: as cenas de dentro são refeitas (móveis e fogo de dentro ficam onde estavam)
  resetHouseScenes(h) {
    if (h.scene) h.insideDelta = h.scene.delta.toJSON(); if (h.upScene) h.upDelta = h.upScene.delta.toJSON();
    for (const k of [h.id, h.id + ':cima']) if (this.houseScenes && this.houseScenes[k]) delete this.houseScenes[k];
    h.scene = null; h.upScene = null;
    for (const hh of this.homes) if (hh.inHouse === h.id || hh.inHouse === h.id + ':cima') hh.obj = null;
    for (const f of this.fires.list) if (f.scene === `casa:${h.id}` || f.scene === `casa:${h.id}:cima`) f.obj = null;
  }
  leaveHouse(silent = false) {
    if (!this.cave || !this.cave.isHouse) return false; const h = this.cave.home; if (h.scene) h.insideDelta = h.scene.delta.toJSON(); if (h.upScene) h.upDelta = h.upScene.delta.toJSON();
    return this.leaveCave(true) && (silent || this.toast('Você saiu de casa.', 1.5), true);
  }
  // ---- desenho do cômodo (peças) ----
  // 0.1.5 (perspectiva do interior): o piso não tem mais o contorno de 1 px que formava "painéis" de parede e é escurecido para se separar
  // da parede; as laterais viram uma faixa contínua (antes: um pedaço de canto por tile, que parecia pino); sombra de oclusão sob as paredes,
  // gradiente de luz (mais escuro ao fundo, mais claro na porta) e sombra sob cada móvel. Tudo por código: nenhuma arte nova.
  houseArt(style, upper) {
    this._houseArt ||= {}; const key = (upper ? 'up_' : '') + style; if (this._houseArt[key]) return this._houseArt[key];
    const T = TS, tint = HOUSE_FLOOR_TINT[style] || [190, 180, 175], floor = [];
    const pn = !upper && this.assets[`piso_${style}`];                               // 0.2.1: piso novo (4 tiles sem contorno): entra direto, sem escurecer
    for (let f = 0; f < 4; f++) {
      if (pn) { const c = document.createElement('canvas'); c.width = T; c.height = T; c.getContext('2d').drawImage(pn, f * T, 0, T, T, 0, 0, T, T); floor.push(c); continue; }
      const src = upper ? this.assets[`up_${style}_piso${f}`] : this.assets[`in_${style}`]; if (!src) { floor.push(null); continue; }
      const c = document.createElement('canvas'); c.width = T; c.height = T; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      const sx = upper ? 0 : f * T;
      g.drawImage(src, sx, 0, T, T, 0, 0, T, T);
      // contorno de 1 px: borda refeita a partir do anel de dentro (sem escalar a imagem)
      g.drawImage(src, sx, 1, T, 1, 0, 0, T, 1); g.drawImage(src, sx, T - 2, T, 1, 0, T - 1, T, 1);
      g.drawImage(src, sx + 1, 0, 1, T, 0, 0, 1, T); g.drawImage(src, sx + T - 2, 0, 1, T, T - 1, 0, 1, T);
      g.drawImage(src, sx + 1, 1, 1, 1, 0, 0, 1, 1); g.drawImage(src, sx + T - 2, 1, 1, 1, T - 1, 0, 1, 1);
      g.drawImage(src, sx + 1, T - 2, 1, 1, 0, T - 1, 1, 1); g.drawImage(src, sx + T - 2, T - 2, 1, 1, T - 1, T - 1, 1, 1);
      g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${tint[0]},${tint[1]},${tint[2]})`; g.fillRect(0, 0, T, T); g.globalCompositeOperation = 'source-over';
      floor.push(c);
    }
    return (this._houseArt[key] = { floor });
  }
  // faixa contínua de parede lateral: o miolo do pedaço de canto repetido, com a ponta de baixo
  drawSideWall(ctx, img, side, y0, y1) {
    const T = TS, sc = this.cave, dx = side === 0 ? 16 : (sc.map.W - 1) * T, sx = side === 0 ? 0 : 16, sy = T + 48;
    const lat = this.assets[`lat_${sc.style}`];
    if (lat) {                                                                     // 0.2.1: lateral da arte nova: topo (20 px), miolo (12 px, repete) e ponta de baixo (20 px)
      const HC = 20, BODY = 12, HB = 20, yb = y1 - HB; let y = y0 + HC;
      ctx.drawImage(lat, sx, 0, 16, HC, dx, y0, 16, HC);
      while (y < yb) { const h = Math.min(BODY, yb - y); ctx.drawImage(lat, sx, HC, 16, h, dx, y, 16, h); y += h; }
      ctx.drawImage(lat, sx, HC + BODY, 16, HB, dx, yb, 16, HB); return; }
    let y = y0; const yEnd = y1 - 8;
    while (y < yEnd) { const h = Math.min(12, yEnd - y); ctx.drawImage(img, sx, sy + 10, 16, h, dx, y, 16, h); y += h; }
    ctx.drawImage(img, sx, sy + 24, 16, 8, dx, yEnd, 16, 8);
  }
  drawHouseInside(ctx, camX, camY, vw, vh) {
    const sc = this.cave, img = this.assets[`in_${sc.style}`], T = TS, { W, H } = sc.map, DOOR_X = HOUSE_IN.DOOR_X; if (!img) return;
    const art = this.houseArt(sc.style, !!sc.upper), WB = 2 * T + 16;                  // WB = onde a parede do fundo termina (piso visível começa)
    ctx.fillStyle = '#0d0a08'; ctx.fillRect(camX, camY, vw, vh);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const f = (x * 7 + y * 3) % 4, fl = art.floor[f];
      if (fl) ctx.drawImage(fl, x * T, y * T); else ctx.drawImage(img, f * T, 0, T, T, x * T, y * T, T, T); }
    // tapete no meio (com sombra)
    const rugX = sc.map.mid > 0 ? (sc.map.mid / 2 + 0.5) * T : W / 2 * T, rx = Math.round(rugX - 32), ry = Math.round(H / 2 * T - 24);
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(rx + 3, ry + 5, 62, 62);
    ctx.drawImage(img, 0, T + 48 + T, 64, 64, rx, ry, 64, 64);
    // rodapé (arte nova): faixa de 8 px onde o piso encontra a parede do fundo
    { const rp = !sc.upper && this.assets[`rodape_${sc.style}`]; if (rp) for (let x = 1; x < W - 1; x++) ctx.drawImage(rp, ((x * 5 + 1) % 3) * T, 0, T, 8, x * T, WB, T, 8); }
    // luz no piso: mais escuro ao fundo (longe da porta), claro perto da frente
    { const g = ctx.createLinearGradient(0, WB, 0, (H - 1) * T); g.addColorStop(0, 'rgba(6,3,1,0.34)'); g.addColorStop(0.55, 'rgba(6,3,1,0.08)'); g.addColorStop(1, 'rgba(6,3,1,0)');
      ctx.fillStyle = g; ctx.fillRect(T, WB, (W - 2) * T, (H - 1) * T - WB); }
    if (sc.map.mid > 0) { const mx = sc.map.mid * T;                       // parede entre os cômodos (face de parede, com passagem embaixo)
      for (let y = 2; y < H - 3; y++) ctx.drawImage(img, 2 * T, T, T, 48, mx, y * T - 16, T, 48);
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(mx, (H - 3) * T - 2, T, 3); }
    // parede do fundo (alta, 48 px): cantos, lisas, janela no meio (se o estilo tem)
    const win = this.cave && STYLES[sc.style].window;
    for (let x = 0; x < W; x++) { const k = x === 0 ? 3 : x === W - 1 ? 4 : (win && x === Math.floor(W / 2)) ? 1 : x % 3 === 0 ? 2 : 0;
      ctx.drawImage(img, k * T, T, T, 48, x * T, 2 * T - 48 + 16, T, 48); }
    // sombra de oclusão onde o piso encontra as paredes (fundo, parede do meio, laterais e frente)
    { const gy = (x0, y0, w, h, a, vert) => { const g = vert ? ctx.createLinearGradient(0, y0, 0, y0 + h) : ctx.createLinearGradient(x0, 0, x0 + w, 0);
        g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h); };
      gy(T, WB, (W - 2) * T, 20, 0.5, true);                                                            // sob a parede do fundo
      if (sc.map.mid > 0) { gy(sc.map.mid * T, 2 * T + 32, T, 12, 0.35, true); }
      { const gl = ctx.createLinearGradient(T, 0, T + 14, 0); gl.addColorStop(0, 'rgba(0,0,0,0.42)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gl; ctx.fillRect(T, WB, 14, (H - 1) * T - WB); }
      { const x0 = (W - 1) * T - 14, gr = ctx.createLinearGradient(x0 + 14, 0, x0, 0); gr.addColorStop(0, 'rgba(0,0,0,0.42)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(x0, WB, 14, (H - 1) * T - WB); }
      { const y0 = (H - 1) * T - 10, gf = ctx.createLinearGradient(0, y0 + 10, 0, y0); gf.addColorStop(0, 'rgba(0,0,0,0.38)'); gf.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gf; ctx.fillRect(T, y0, (W - 2) * T, 10); } }
    // laterais: faixa contínua
    this.drawSideWall(ctx, img, 0, WB, (H - 1) * T + 2); this.drawSideWall(ctx, img, 1, WB, (H - 1) * T + 2);
    // parede de baixo com a porta (o andar de cima tem guarda-corpo)
    const rail = sc.upper && this.assets[`up_${sc.style}_guarda`];
    for (let x = 0; x < W; x++) { if (rail) ctx.drawImage(rail, x * T, (H - 1) * T); else ctx.drawImage(img, x === DOOR_X ? 64 : 32, T + 48, T, 16, x * T, (H - 1) * T, T, 16); }
    // sombra sob os móveis (elipse na base; a escada, a porta e a tocha de parede não)
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    for (const o of sc.objects) { const c = o.collider; if (!c || o.isHouseDoor || o.isStair || o.type === 'torch_wall') continue;
      ctx.beginPath(); ctx.ellipse(c.x + c.w / 2, c.y + c.h - 1, c.w / 2 + 4, Math.max(4, c.h / 2 + 2), 0, 0, Math.PI * 2); ctx.fill(); }
    if (sc.upper) return;
    // luz do dia pela porta (e pela janela) — mais fraca se chove
    const day = 1 - lightAt(this.clock.hour)[3], rain = this.weather.raining ? 0.5 : 1;
    if (day > 0.2) { ctx.globalAlpha = Math.min(0.85, day) * rain;
      const lp = this.assets.luz_porta; if (lp) ctx.drawImage(lp, DOOR_X * T + 16 - lp.width / 2, (H - 1) * T - lp.height + 4);
      const lj = this.assets.luz_janela; if (lj && win) ctx.drawImage(lj, Math.floor(W / 2) * T - 4, 2 * T + 2);
      ctx.globalAlpha = 1; }
  }
  // escuridão dentro: de noite escuro; de dia só a oca (sem janela) fica na penumbra
  houseDark() { const sc = this.cave, night = lightAt(this.clock.hour)[3]; const base = STYLES[sc.style].window ? 0 : 0.45; return Math.min(0.9, Math.max(base, night * 1.1)); }
}
