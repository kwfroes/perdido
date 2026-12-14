// Gerador v3 = gerador v2 (relevo, rios, ilhas, vilas, vegetação) + ZONAS DE BIOMA por semente.
//
// Por que uma passagem sobre o v2 e não um gerador novo: o v2 continua gerando exatamente o que sempre gerou (mundos e saves de código V2-... não mudam);
// o v3 pega o mundo do v2 e acrescenta o mapa de bioma (world.zone, um valor por tile) e a vegetação própria de cada zona.
//
// O mapa de bioma é um CAMPO, não uma lista de ilhas: serve para a ilha principal, as ilhas de vila e, no futuro, o continente
// (que será só mais terra no mesmo campo). Cada mundo tem o seu: a semente sorteia o "apetite seco" (alguns mundos quase não têm Caatinga, outros têm
// várias manchas grandes) e o ruído decide onde as manchas caem. Regras (todas no campo, nada fixo no mapa):
//   - a costa é úmida: só entra mancha a >= SEA_MIN tiles do mar (ilha pequena não tem miolo: nunca vira Caatinga);
//   - o rio e o lago ficam verdes (mata ciliar): nada de Caatinga a <= FRESH_BUF tiles de água doce;
//   - o início do jogo é sempre mata (START_BUF); manchas pequenas somem (MIN_AREA); bordas orgânicas (filtro de maioria).
// Em zona: a vegetação da mata sai e entra a da Caatinga (js/data/caatingaObjects.js); biome[] vira BIOME.CAATINGA.
// Só no 400x400: o 200x200 não recebe conteúdo novo (continua com o mapa do v2, sem zonas).
import { generateWorld as generateV2 } from './generator2.js';
import { mulberry32, makeNoise2D, fbm01 } from './noise.js';
import { streamSeed, formatCode } from './seed.js';
import { components } from './algo.js';
import { TERRAIN as TR, BIOME as BI, WATER_KIND as WK, ZONE, TILE as T } from './constants.js';
import { OBJECT_DEFS } from '../data/objects.js';
import { CAATINGA_SOLID, CAATINGA_DECOR } from '../data/caatingaObjects.js';

export const VERSION = 3;
export const P3 = {
  SEA_MIN: 9, FRESH_BUF: 3, START_BUF: 50,
  FREQ: 0.011, OCT: 3, COAST_RAMP: 18, COAST_W: 0.22,
  NONE_P: 0.22, SHARE: [0.05, 0.22],        // apetite seco do mundo: 22% dos mundos não têm Caatinga; os demais de 5% a 22% da terra (a conta é por quantil do campo, não por limiar fixo)
  SLACK: 1.12,                              // o filtro e as manchas pequenas tiram um pouco: pede-se um pouco a mais
  MIN_AREA: 700, SMOOTH: 2, MAX_SHARE: 0.30,
  SITE_CLEAR: 16,                           // sem vegetação nova em volta do lugar da vila (tiles)
  SOLID_P: 0.16, DECOR_P: 0.6, THICKET: [0.35, 1.5], JUAZEIRO_P: 0.07, LAJEDO_P: 0.012, HERB_KEEP: 0.35,
};

function distanceField(W, H, isSource, limit) {
  const N = W * H, d = new Uint8Array(N).fill(255), q = new Int32Array(N); let qh = 0, qt = 0;
  for (let i = 0; i < N; i++) if (isSource(i)) { d[i] = 0; q[qt++] = i; }
  while (qh < qt) {
    const i = q[qh++], x = i % W, y = (i / W) | 0, v = d[i]; if (v >= limit) continue;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = ny * W + nx; if (d[j] === 255) { d[j] = v + 1; q[qt++] = j; }
    }
  }
  return d;
}
const pickW = (list, r) => { let tot = 0; for (const e of list) tot += e[1]; let a = r * tot; for (const e of list) { if (a < e[1]) return e[0]; a -= e[1]; } return list[list.length - 1][0]; };
const VEG = /^(tree_|bush_|plant_|flower_|banana_|coco_|siri_|pitanga_|hive_)/;

// o campo de bioma (puro: mesmo mundo do v2 + mesma semente => mesmas zonas). Devolve { zone, zones, bias, share }
export function computeZones(w, key) {
  const { W, H, terrain, waterKind } = w, N = W * H, zone = new Uint8Array(N);
  const rng = mulberry32(streamSeed(key, 'bioma-apetite')), u = rng(), want = u < P3.NONE_P ? 0 : P3.SHARE[0] + (u - P3.NONE_P) / (1 - P3.NONE_P) * (P3.SHARE[1] - P3.SHARE[0]);
  const noise = makeNoise2D(streamSeed(key, 'bioma-aridez'));
  const dSea = distanceField(W, H, i => waterKind[i] === WK.SEA, 40);
  const dFresh = distanceField(W, H, i => waterKind[i] === WK.LAKE || waterKind[i] === WK.RIVER || waterKind[i] === WK.FORD, P3.FRESH_BUF + 2);
  const sx = w.start.tx, sy = w.start.ty;
  let landTiles = 0; const cand = new Uint8Array(N), val = new Float32Array(N), pool = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (terrain[i] === TR.WATER) continue; landTiles++;
    if (terrain[i] === TR.SAND || dSea[i] < P3.SEA_MIN || dFresh[i] <= P3.FRESH_BUF) continue;
    const dx = x - sx, dy = y - sy; if (dx * dx + dy * dy < P3.START_BUF * P3.START_BUF) continue;
    const c = Math.min(1, Math.max(0, (dSea[i] - P3.SEA_MIN) / P3.COAST_RAMP)) * P3.COAST_W;      // quanto mais longe do mar, mais seco
    val[i] = fbm01(noise, x * P3.FREQ, y * P3.FREQ, P3.OCT) + c; pool.push(val[i]); cand[i] = 2;     // 2 = candidato; vira 1 se passar do quantil
  }
  // limiar = o valor que deixa `want` da terra acima dele (quanto mais seco, mais alto o campo): o mundo tem a quantidade sorteada de Caatinga, onde o ruído mandar
  let th = Infinity; if (want > 0 && pool.length) { pool.sort((a, b) => a - b); const k = Math.max(0, Math.min(pool.length - 1, pool.length - Math.round(want * landTiles * P3.SLACK))); th = pool[k]; }
  for (let i = 0; i < N; i++) cand[i] = cand[i] === 2 && val[i] >= th ? 1 : 0;
  let m = cand;
  for (let it = 0; it < P3.SMOOTH; it++) {                              // filtro de maioria: bordas orgânicas e sem pontinhos
    const n = new Uint8Array(N);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!cand[i]) continue;
      let s = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += m[i + dy * W + dx]; n[i] = s >= 5 ? 1 : 0; }
    m = n;
  }
  const c = components(m, W, H, 1), zones = []; let total = 0;
  for (let k = 0; k < c.sizes.length; k++) if (c.sizes[k] >= P3.MIN_AREA) zones.push({ id: zones.length + 1, kind: ZONE.CAATINGA, size: c.sizes[k], _k: k, sx: 0, sy: 0, x0: W, y0: H, x1: 0, y1: 0 });
  const byK = new Map(zones.map(z => [z._k, z]));
  for (let i = 0; i < N; i++) { const z = c.lab[i] >= 0 ? byK.get(c.lab[i]) : null; if (!z) continue; zone[i] = ZONE.CAATINGA; total++;
    const x = i % W, y = (i / W) | 0; z.sx += x; z.sy += y; if (x < z.x0) z.x0 = x; if (y < z.y0) z.y0 = y; if (x > z.x1) z.x1 = x; if (y > z.y1) z.y1 = y; }
  const share = landTiles ? total / landTiles : 0;
  const bias = want;
  if (share > P3.MAX_SHARE) { zone.fill(0); zones.length = 0; total = 0; }           // proteção: mundo nunca vira deserto (não acontece com os parâmetros atuais)
  for (const z of zones) { z.cx = Math.round(z.sx / z.size); z.cy = Math.round(z.sy / z.size); delete z.sx; delete z.sy; delete z._k; }
  zones.sort((a, b) => b.size - a.size); zones.forEach((z, i) => { z.id = i + 1; });
  return { zone, zones, bias, share: zones.length ? share : 0, landTiles };
}

export async function generateWorld(code, opts = {}) {
  if (code.version !== VERSION) throw new Error(`Gerador v${code.version} indisponível aqui (este é o v${VERSION})`);
  const w = await generateV2({ ...code, version: 2 }, opts);
  const { W, H } = w, N = W * H, key = `${formatCode(code)}${w.attempt ? '#' + w.attempt : ''}`;
  w.code = formatCode(code); w.version = VERSION; w.sizeKey = code.size; w.key = key;
  w.zone = new Uint8Array(N); w.zones = []; w.zoneInfo = { want: 0, share: 0, objects: 0 };
  if (W < 400) return w;                                                   // 200x200: sem zonas (não recebe conteúdo novo)
  return applyCaatinga(w,key,computeZones(w,key));
}

export function applyCaatinga(w,key,Z){
  const {W,H}=w,N=W*H;
  w.zone = Z.zone; w.zones = Z.zones; w.zoneInfo = { want: Z.bias, share: Z.share, objects: 0 };
  if (!Z.zones.length) return w;

  // ---- vegetação: a da mata sai, a da Caatinga entra ----
  const rng = mulberry32(streamSeed(key, 'bioma-vegetacao')), nTh = makeNoise2D(streamSeed(key, 'bioma-moita'));
  const tileOf = (o) => Math.min(H - 1, Math.max(0, Math.floor((o.y - 1) / T))) * W + Math.min(W - 1, Math.max(0, Math.floor(o.x / T)));
  const kept = [];
  for (const o of w.objects) { if (Z.zone[tileOf(o)] && VEG.test(o.type) && !(o.type === 'plant_herb' && rng() < P3.HERB_KEEP)) continue; kept.push(o); }
  const cw = W >> 1, solid = new Uint8Array(cw * (H >> 1));                  // células de 2x2 tiles com obstáculo
  const markCell = (tx, ty, r = 0) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const cx = (tx >> 1) + dx, cy = (ty >> 1) + dy; if (cx >= 0 && cy >= 0 && cx < cw && cy < (H >> 1)) solid[cy * cw + cx] = 1; } };
  for (const o of kept) { const d = OBJECT_DEFS[o.type]; if (d && d.collider) markCell(Math.floor(o.x / T), Math.floor((o.y - 1) / T), 0); }
  const sites = []; for (const v of w.vilaIsles || []) { if (v.site) sites.push(v.site); if (v.pond) sites.push(v.pond); }
  const nearSite = (tx, ty) => sites.some(s => (s.tx - tx) * (s.tx - tx) + (s.ty - ty) * (s.ty - ty) < P3.SITE_CLEAR * P3.SITE_CLEAR);
  const dFresh = distanceField(W, H, i => w.waterKind[i] === WK.LAKE || w.waterKind[i] === WK.RIVER || w.waterKind[i] === WK.FORD, 10);
  const add = [], ok = (tx, ty) => { const i = ty * W + tx; return Z.zone[i] && w.terrain[i] === TR.GRASS && !w.reserved[i] && !nearSite(tx, ty); };
  const freeAround = (tx, ty, r = 1) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const cx = (tx >> 1) + dx, cy = (ty >> 1) + dy; if (cx < 0 || cy < 0 || cx >= cw || cy >= (H >> 1) || solid[cy * cw + cx]) return false; } return true; };
  const put = (type, tx, ty, r) => { const x = Math.round((tx + 0.15 + 0.7 * r()) * T), y = Math.round((ty + 0.3 + 0.7 * r()) * T); add.push({ type, x, y, flip: r() < 0.5 }); };
  for (let cy = 1; cy < (H >> 1) - 1; cy++) for (let cx = 1; cx < cw - 1; cx++) {
    const tx = cx * 2 + (rng() < 0.5 ? 0 : 1), ty = cy * 2 + (rng() < 0.5 ? 0 : 1), r1 = rng(), r2 = rng(); if (!ok(tx, ty)) continue;
    const thick = P3.THICKET[0] + (P3.THICKET[1] - P3.THICKET[0]) * fbm01(nTh, tx * 0.045, ty * 0.045, 2), i = ty * W + tx;
    if (dFresh[i] >= P3.FRESH_BUF + 1 && dFresh[i] <= P3.FRESH_BUF + 4 && r1 < P3.JUAZEIRO_P && freeAround(tx, ty, 2)) { put('juazeiro', tx, ty, rng); markCell(tx, ty, 1); continue; }   // o verde que sobra à beira do rio
    if (r1 < P3.LAJEDO_P && freeAround(tx, ty, 1)) { put(pickW([['lajedo', 1], ['lajedo_toca', 1.4], ['lajedo_toca_b', 1.4]], rng() * 0.999999), tx, ty, rng); markCell(tx, ty, 1); continue; }
    if (r1 < P3.SOLID_P * thick && freeAround(tx, ty, 1)) { put(pickW(CAATINGA_SOLID, rng() * 0.999999), tx, ty, rng); markCell(tx, ty, 0); }
    else if (r2 < P3.DECOR_P) put(pickW(CAATINGA_DECOR, rng() * 0.999999), tx, ty, rng);
  }
  w.objects = kept.concat(add); w.zoneInfo.objects = add.length;
  // biome[]: zona = BIOME.CAATINGA (a trilha continua clareira)
  for (let i = 0; i < N; i++) if (Z.zone[i] && (w.biome[i] === BI.MEADOW || w.biome[i] === BI.FOREST || w.biome[i] === BI.ROCKY)) w.biome[i] = BI.CAATINGA;
  w.stats = { ...w.stats, objects: w.objects.length, caatinga: { share: Z.share, zones: Z.zones.length, objects: add.length, want: Z.bias } };
  return w;
}
