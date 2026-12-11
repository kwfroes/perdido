// Gerador v3 (v2 + zonas de bioma por semente).   node tests/generator3.test.mjs [--quick]
import { generateWorld as gen3, computeZones, P3 } from '../js/world/generator3.js';
import { generateWorld as gen2 } from '../js/world/generator2.js';
import { generateWorld as genAny } from '../js/world/index.js';
import { parseCode, GENERATOR_VERSION, SIZES_BY_VERSION } from '../js/world/seed.js';
import { placeFauna } from '../js/world/fauna.js';
import { TERRAIN as TR, BIOME as BI, WATER_KIND as WK, ZONE, TILE as T } from '../js/world/constants.js';
import { OBJECT_DEFS } from '../js/data/objects.js';
import { CAATINGA_DEFS } from '../js/data/caatingaObjects.js';
import { CollisionWorld } from '../js/engine/collision.js';
import { buildWaterRects } from '../js/world/worldCollision.js';
const QUICK = process.argv.includes('--quick');
const R = []; const ok = (n, c, e = '') => { R.push([c, n, e]); if (!c) console.log(`  FALHA | ${n} | ${e}`); };
const SEEDS = QUICK ? ['T4', 'T0', 'T1'] : ['T4', 'T0', 'T1', 'T2', 'T3', 'T5', 'T6', 'T7', 'T8', 'T9'];

// ---- código e versões ----
ok('mundos novos usam o gerador v5 e o v3 tem os tamanhos G e E', GENERATOR_VERSION === 5 && SIZES_BY_VERSION[3].G === 200 && SIZES_BY_VERSION[3].E === 400);
ok('código V3-E-ABC é aceito e V2 continua aceito', parseCode('V3-E-ABC').ok && parseCode('V3-E-ABC').code.version === 3 && parseCode('V2-E-ABC').ok && parseCode('abc').code.version === 5);
const worlds = []; for (const s of SEEDS) worlds.push(await gen3({ version: 3, size: 'E', seed: s }));
const w0 = worlds[0];
ok('o despachante gera V3 (versão 3, código V3-...)', w0.version === 3 && w0.code === 'V3-E-T4' && w0.zone instanceof Uint8Array && w0.zone.length === 160000);

// ---- v3 = v2 + zonas: relevo, água, ilhas, início iguais ----
{ const v2 = await gen2({ version: 2, size: 'E', seed: 'T4' }), same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  ok('mesma semente: terreno, tipo de água, ilhas e início iguais aos do v2', same(w0.terrain, v2.terrain) && same(w0.waterKind, v2.waterKind) && same(w0.islet, v2.islet) && w0.start.x === v2.start.x && w0.start.y === v2.start.y);
  ok('fora das zonas, os objetos do v2 continuam (rochas, minérios, canoa, remo)', ['rock_l', 'rock_m', 'ore_ferro', 'canoe', 'paddle'].every(t => w0.objects.filter(o => o.type === t).length >= v2.objects.filter(o => o.type === t && !w0.zone[Math.floor((o.y - 1) / T) * w0.W + Math.floor(o.x / T)]).length));
  const again = await gen3({ version: 3, size: 'E', seed: 'T4' });
  ok('determinístico: gerar de novo dá as mesmas zonas e o mesmo número de objetos', again.zone.every((v, i) => v === w0.zone[i]) && again.objects.length === w0.objects.length && JSON.stringify(again.zones) === JSON.stringify(w0.zones));
  const g200 = await gen3({ version: 3, size: 'G', seed: 'T4' }); ok('200x200: sem zonas (não recebe conteúdo novo)', g200.zones.length === 0 && g200.zone.every(v => v === 0) && g200.version === 3);
  const any = await genAny(parseCode('V2-E-T4').code); ok('código V2 continua gerando o mundo do v2 (sem zonas)', any.version === 2 && !any.zone); }

// ---- o bioma é por semente: nem todo mundo tem ----
const withZ = worlds.filter(w => w.zones.length), noneZ = worlds.filter(w => !w.zones.length);
ok(`nem todos os mundos têm Caatinga (${withZ.length} com, ${noneZ.length} sem, de ${worlds.length})`, withZ.length >= 1 && (QUICK || noneZ.length >= 1), withZ.map(w => w.code).join());
{ const shares = withZ.map(w => w.zoneInfo.share); ok(`quando existe, é de ${Math.round(P3.SHARE[0] * 100) - 1}% a ${Math.round(MAX(P3.MAX_SHARE) * 100)}% da terra (${shares.map(s => Math.round(s * 100)).join(', ')}%)`, shares.every(s => s > 0.03 && s <= P3.MAX_SHARE)); }
function MAX(x) { return x; }
ok('mundos diferentes têm manchas diferentes (centros não repetem)', new Set(withZ.map(w => w.zones.map(z => z.cx + ',' + z.cy).join(';'))).size === withZ.length);

// ---- regras do campo: costa úmida, mata ciliar, início verde, nada pequeno ----
const win = (w, i, r, test) => { const x = i % w.W, y = (i / w.W) | 0; for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w.W || ny >= w.H) continue; if (test(ny * w.W + nx)) return true; } return false; };
for (const w of withZ.slice(0, QUICK ? 1 : 4)) {
  let bad = { water: 0, sand: 0, sea: 0, fresh: 0, start: 0, islet: 0 }, n = 0;
  for (let i = 0; i < w.W * w.H; i++) { if (!w.zone[i]) continue; n++;
    if (w.terrain[i] === TR.WATER) bad.water++; if (w.terrain[i] === TR.SAND) bad.sand++;
    if (win(w, i, P3.SEA_MIN - 1, j => w.waterKind[j] === WK.SEA)) bad.sea++;
    if (win(w, i, P3.FRESH_BUF, j => w.waterKind[j] === WK.LAKE || w.waterKind[j] === WK.RIVER || w.waterKind[j] === WK.FORD)) bad.fresh++;
    if (Math.hypot((i % w.W) - w.start.tx, ((i / w.W) | 0) - w.start.ty) < P3.START_BUF - 0.01) bad.start++;
    if (w.islet[i] && w.islet[i] < 100) bad.islet++; }
  ok(`${w.code}: nenhuma zona na água, na areia, a menos de ${P3.SEA_MIN} tiles do mar, a ${P3.FRESH_BUF} da água doce, a ${P3.START_BUF} do início ou em ilhota (${n} tiles)`, Object.values(bad).every(v => v === 0), JSON.stringify(bad));
  ok(`${w.code}: toda mancha tem pelo menos ${P3.MIN_AREA} tiles e a soma bate`, w.zones.every(z => z.size >= P3.MIN_AREA) && w.zones.reduce((a, z) => a + z.size, 0) === n);
}
ok('ilha pequena nunca vira Caatinga (miolo a menos de 9 tiles do mar)', worlds.every(w => { const smallTiles = []; for (let i = 0; i < w.W * w.H; i++) if (w.zone[i] && w.islet[i] && w.islet[i] < 100) return false; return true; }));
{ const vi = worlds.flatMap(w => (w.vilaIsles || []).map(v => ({ w, v }))); const hit = vi.filter(({ w, v }) => { for (let i = 0; i < w.W * w.H; i++) if (w.islet[i] === v.id && w.zone[i]) return true; return false; });
  ok(`ilhas de vila maiores podem ter mancha (${hit.length} de ${vi.length} ilhas) e as pequenas, não`, hit.every(({ v }) => v.size >= 2000)); }

// ---- vegetação ----
for (const w of withZ.slice(0, QUICK ? 1 : 3)) {
  const tile = (o) => Math.floor((o.y - 1) / T) * w.W + Math.floor(o.x / T), inZ = (o) => w.zone[tile(o)] === ZONE.CAATINGA;
  const forest = w.objects.filter(o => inZ(o) && /^(tree_|bush_|plant_|flower_|banana_|coco_|siri_|pitanga_|hive_)/.test(o.type) && o.type !== 'plant_herb');
  ok(`${w.code}: dentro da zona não sobra vegetação da mata (${forest.length}); a erva fica`, forest.length === 0);
  const cat = w.objects.filter(o => CAATINGA_DEFS[o.type]);
  ok(`${w.code}: ${cat.length} plantas da Caatinga, todas dentro de zona e com definição`, cat.length > 300 && cat.every(inZ) && cat.every(o => OBJECT_DEFS[o.type]));
  const tipos = new Set(cat.map(o => o.type)); ok(`${w.code}: variedade (${tipos.size} tipos: cactos, árvores, arbustos, capim, juazeiro à beira d'água)`, tipos.size >= 12 && tipos.has('mandacaru_g') && tipos.has('xiquexique'));
  ok(`${w.code}: só os tipos SECOS são gerados (a chuva é só o desenho)`, cat.every(o => !/_chuva$|_flor$|_fruto$|^capim_verde/.test(o.type)));
  let nb = 0, bad = 0; for (let i = 0; i < w.W * w.H; i++) if (w.zone[i]) { nb++; if (w.biome[i] !== BI.CAATINGA && w.biome[i] !== BI.CLEARING && w.biome[i] !== BI.BEACH) bad++; }
  ok(`${w.code}: biome[] da zona é CAATINGA (a trilha continua clareira)`, bad === 0 && w.biome.some((b, i) => w.zone[i] && b === BI.CAATINGA));
  // sem sobreposição de obstáculos novos e afastados das trilhas/vilas
  const sol = cat.filter(o => OBJECT_DEFS[o.type].collider); let close = 0; for (let k = 0; k < sol.length; k++) for (let m = k + 1; m < Math.min(sol.length, k + 40); m++) if (Math.abs(sol[k].x - sol[m].x) < 40 && Math.abs(sol[k].y - sol[m].y) < 30 && sol[k].type !== 'lajedo' && sol[m].type !== 'lajedo') close++;
  ok(`${w.code}: obstáculos novos não se amontoam (${close} pares colados)`, close < sol.length * 0.02);
  ok(`${w.code}: nada da Caatinga em cima da trilha ou dos lugares a descobrir`, cat.every(o => !w.reserved[tile(o)]));
}

// ---- alcance a pé (a vegetação nova não pode fechar o mundo) ----
function reach(w) {
  const cw = new CollisionWorld(w.W * T, w.H * T); buildWaterRects(w).forEach(r2 => cw.add(r2, 'water'));
  w.objects.forEach(o => { const c2 = OBJECT_DEFS[o.type].collider; if (c2) cw.add({ x: o.x - c2.w / 2, y: o.y - c2.h, w: c2.w, h: c2.h }, o); });
  const S = 16, FW = 16, FH = 10, freeAt = (px, py) => { if (px < FW / 2 || px > w.W * T - FW / 2 || py < FH || py > w.H * T) return false;
    for (const r2 of cw.query(px - FW / 2, py - FH, px + FW / 2, py)) if (px - FW / 2 < r2.x + r2.w && px + FW / 2 > r2.x && py - FH < r2.y + r2.h && py > r2.y) return false; return true; };
  const ox = w.start.x % S, oy = w.start.y % S, cols = Math.floor((w.W * T - ox) / S), rows = Math.floor((w.H * T - oy) / S), seen = new Uint8Array(cols * rows), q = new Int32Array(cols * rows); let h = 0, t = 0;
  const s0 = Math.round((w.start.y - oy) / S) * cols + Math.round((w.start.x - ox) / S); seen[s0] = 1; q[t++] = s0;
  while (h < t) { const i = q[h++], cx = i % cols, cy = (i / cols) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue; const j = ny * cols + nx; if (seen[j] || !freeAt(ox + nx * S, oy + ny * S)) continue; seen[j] = 1; q[t++] = j; } }
  let freeZ = 0, reachedZ = 0, freeAll = 0, reachedAll = 0;
  for (let cy = 0; cy < rows; cy++) for (let cx = 0; cx < cols; cx++) { const px = ox + cx * S, py = oy + cy * S, tx = Math.floor(px / T), ty = Math.floor((py - 1) / T), ti = ty * w.W + tx;
    if (w.at(tx, ty) === TR.WATER || w.islet[ti] || !freeAt(px, py)) continue; freeAll++; if (seen[cy * cols + cx]) reachedAll++; if (w.zone[ti]) { freeZ++; if (seen[cy * cols + cx]) reachedZ++; } }
  return { zone: reachedZ / Math.max(1, freeZ), all: reachedAll / freeAll, freeZ };
}
for (const w of withZ.slice(0, QUICK ? 1 : 2)) { const r = reach(w); ok(`${w.code}: >= 95% do chão livre alcançável a pé, também dentro da Caatinga (${(r.all * 100).toFixed(1)}% / zona ${(r.zone * 100).toFixed(1)}% de ${r.freeZ} células)`, r.all >= 0.95 && r.zone >= 0.95); }

// ---- fauna da Caatinga ----
for (const w of withZ.slice(0, QUICK ? 1 : 3)) {
  const F = placeFauna(w), sp = (n) => F.animals.filter(a => a.species === n), inC = (a) => w.biome[Math.floor((a.y - 1) / T) * w.W + Math.floor(a.x / T)] === BI.CAATINGA;
  const names = ['sarue', 'tatu_bola', 'calango', 'cascavel', 'escorpiao']; const total = names.reduce((s, n) => s + sp(n).length, 0);
  ok(`${w.code}: bichos da Caatinga nascem (${names.map(n => n + ' ' + sp(n).length).join(', ')})`, total >= 8 && sp('calango').length >= 1 && sp('cascavel').length >= 1);
  ok(`${w.code}: sarué, tatu-bola, calango e cascavel só nascem em chão de Caatinga`, ['sarue', 'tatu_bola', 'calango', 'cascavel'].every(n => sp(n).every(inC)));
  const esc = sp('escorpiao'), under = w.objects.filter(o => ['rock_s', 'rock_m', 'rock_l', 'lajedo', 'lajedo_toca', 'lajedo_toca_b', 'pedra_fresta', 'pedra_fresta_b', 'tronco_seco', 'cacto_morto'].includes(o.type)), denX = (o) => { const d = OBJECT_DEFS[o.type].den; return d ? d.dx * (o.flip ? -1 : 1) : 0; };
  ok(`${w.code}: escorpião nasce rente a pedra ou tronco (${esc.length})`, esc.length >= 1 && esc.every(a => under.some(o => Math.abs(o.x + denX(o) - a.x) <= 40 && a.y - o.y >= 0 && a.y - o.y <= 14)));
  ok(`${w.code}: nenhum bicho perigoso a menos de 140 px do início`, F.animals.filter(a => a.species === 'cascavel' || a.species === 'escorpiao').every(a => Math.hypot(a.x - w.start.x, a.y - w.start.y) >= 140));
}
for (const w of noneZ.slice(0, 1)) { const F = placeFauna(w); ok(`${w.code} (sem Caatinga): sem cascavel, escorpião nem calango`, !F.animals.some(a => ['cascavel', 'escorpiao', 'calango', 'sarue', 'tatu_bola'].includes(a.species))); }

const f = R.filter(r => !r[0]); console.log(`\n${R.length - f.length} de ${R.length} verificações passaram.`); process.exit(f.length ? 1 : 0);
