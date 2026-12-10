// A cheia como PARTE DO RIO: o chão refeito com a margem alagada como água, correnteza no sentido do rio, barro recortado pela água,
// subida e descida em fusão. Só visual: colisão, profundidade e save continuam os de antes.   node tests/browserless/floodriver.test.mjs
process.env.CODE = process.env.CODE || 'V2-E-1808-1997';
process.env.W = process.env.W || '640'; process.env.H = process.env.H || '360';
const { step, G } = await import('./harness.mjs');
const { CONFIG } = await import('../../js/core/config.js');
const { TERRAIN: TR, WATER_KIND: WK } = await import('../../js/world/constants.js');
const { floodView } = await import('../../js/world/current.js');
const { WaterAnimator } = await import('../../js/world/waterAnim.js');
const R = []; const ok = (n, c, e = '') => R.push([c, n, e]);
const W = G.world, T = 32, P = G.player, vw = G.renderer.width, vh = G.renderer.height;
step(3); G.terminal.run('clima chuva'); G.terminal.run('estacao chuvas'); G.weather.wet = 0.9; G.riverStep();

// ---------- a vista da cheia (lógica pura) ----------
const orig = W.terrain.slice(), origKind = W.waterKind.slice(), origFlow = W.flow.slice();
const fv = floodView(W, G.ringSet, G.cur.base, G.depth);
ok('o mundo gerado NÃO é alterado pela vista da cheia', orig.every((v, i) => v === W.terrain[i]) && origKind.every((v, i) => v === W.waterKind[i]) && origFlow.every((v, i) => v === W.flow[i]));
ok(`cada um dos ${G.ringSet.size} tiles alagados vira água (tipo cheia) com profundidade 1`, [...G.ringSet].every(i => fv.terrain[i] === TR.WATER && fv.waterKind[i] === WK.FLOOD && fv.depth[i] === 1));
ok('fora da margem alagada nada muda (terra, rio, lago, mar e vau)', fv.terrain.every((v, i) => G.ringSet.has(i) || v === orig[i]) && fv.waterKind.every((v, i) => G.ringSet.has(i) || v === origKind[i]));
ok('baseTerrain guarda o terreno de verdade (a areia seca continua areia)', fv.baseTerrain === W.terrain && [...G.ringSet].some(i => fv.baseTerrain[i] === TR.SAND));
{ let withFlow = 0, same = 0, n = 0;
  for (const i of G.ringSet) { n++; if (!fv.flow[i]) continue; withFlow++; const x = i % W.W, y = (i / W.W) | 0; let hit = false;
    for (let dy = -1; dy <= 1 && !hit; dy++) for (let dx = -1; dx <= 1; dx++) { const j = (y + dy) * W.W + x + dx; if ((dx || dy) && (W.waterKind[j] === WK.RIVER || W.waterKind[j] === WK.FORD) && W.flow[j] === fv.flow[i]) { hit = true; break; } }
    if (hit) same++; }
  ok(`a cheia herda o sentido do fluxo de um rio vizinho (${same} de ${withFlow} tiles; ${n - withFlow} sem fluxo)`, withFlow > 0.95 * n && same === withFlow); }

// ---------- a sessão: sobe, desenha como rio, desce ----------
G.river.flooded = true; G._fa = 0; step(3);
ok('a vista da cheia nasce com a primeira cheia (chão próprio e água animada própria)', !!G._fv && !!G.floodGround && !!G.waterF && G.waterF.enabled === G.water.enabled);
{ let t = 0, f0 = G._fa; while (G._fa < 1 && t < 600) { step(1); t++; } ok(`a cheia sobe aos poucos até 1 (${(t / 60).toFixed(1)} s; começou em ${f0.toFixed(2)})`, G._fa === 1 && t >= 120 && t <= 240, `${t} quadros`); }
const calm = () => { G.weather.force = 'clear'; G.weather.wet = 0; G.weather.now = { ...G.weather.now, state: 'clear', rain: 0 }; G.terminal.run('estacao seca'); G.riverStep(); };   // o rio baixa de verdade (o jogo recalcula a cheia a cada passo)
calm(); { let t = 0; step(1); const mid = G._fa; while (G._fa > 0 && t < 900) { step(1); t++; } ok(`ao baixar o rio a cheia recua devagar até 0 (${(t / 60).toFixed(1)} s; no 1º quadro ${mid.toFixed(3)})`, G._fa === 0 && mid > 0.95 && t >= 200 && t <= 400, `${t} quadros`); }
G.terminal.run('estacao chuvas'); G.weather.force = 'rain'; G.weather.wet = 0.9; G.weather.now = { ...G.weather.now, state: 'rain', rain: 1 }; G.riverStep(); step(1); { CONFIG.FLOOD_AS_RIVER = false; G._fa = 0; step(5); ok('com FLOOD_AS_RIVER desligado a cheia não sobe (volta para as peças antigas)', G._fa === 0); CONFIG.FLOOD_AS_RIVER = true; }
step(240); ok('cheia plena: fade em 1', G._fa === 1 && G.river.flooded);

// ---------- onde a cheia aparece ----------
// um tile de rio com um vizinho alagado (é nele que aparecia a faixa de areia entre o rio e a cheia)
let spot = null;
for (const i of G.ringSet) { const x = i % W.W, y = (i / W.W) | 0; if (x < 4 || y < 4 || x > W.W - 5 || y > W.H - 5) continue;
  const e = i + 1; if (W.waterKind[e] === WK.RIVER && !G.ringSet.has(e) && W.terrain[i] !== TR.WATER && W.waterKind[i + 2] === WK.RIVER) { spot = { x, y, i }; break; } }
ok('achei uma margem alagada com o rio logo ao lado (E)', !!spot);
const cs = G.ground.cs, chunkOf = (g, tx, ty) => g.get(Math.floor(tx * T / cs), Math.floor(ty * T / cs));
const px = (g, tx, ty, ox, oy) => { const c = chunkOf(g, tx, ty), ctx = c.getContext('2d'); return ctx.getImageData((tx * T) % cs + ox, (ty * T) % cs + oy, 1, 1).data; };
const isWaterPx = (d) => d[2] > d[0] + 8;      // a água tem azul maior que o vermelho; espuma e areia molhada, o contrário
{ const a = px(G.ground, spot.x, spot.y, 16, 16), b = px(G.floodGround, spot.x, spot.y, 16, 16);
  ok(`o tile da margem alagada: no chão normal é terra (${[...a].slice(0, 3)}), no chão da cheia é água (${[...b].slice(0, 3)})`, !isWaterPx(a) && isWaterPx(b)); }
{ // o tile de rio ao lado: a borda voltada para a cheia era espuma e areia molhada (a "faixa de areia"); agora é água corrida
  let bad = 0, fixed = 0, n = 0;
  for (const i of G.ringSet) { const x = i % W.W, y = (i / W.W) | 0; const j = i + 1, jx = j % W.W;
    if (jx < 2 || W.waterKind[j] !== WK.RIVER || G.ringSet.has(j) || W.terrain[i] === TR.WATER) continue;
    const a = px(G.ground, jx, y, 1, 16), b = px(G.floodGround, jx, y, 1, 16); n++;
    if (!isWaterPx(a)) { bad++; if (isWaterPx(b)) fixed++; } if (n >= 60) break; }
  ok(`a faixa de areia entre o rio e a cheia some (${fixed} de ${bad} faixas viraram água; ${n} margens olhadas)`, bad > 0 && fixed >= bad * 0.9, `${fixed}/${bad}`); }
{ // longe do rio o chão da cheia é igual ao normal
  let diff = 0, n = 0; for (let k = 0; k < 40; k++) { const tx = 20 + k * 3, ty = 20 + k * 2; if (G.ringSet.has(ty * W.W + tx) || W.terrain[ty * W.W + tx] === TR.WATER) continue;
    let near = false; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (G.ringSet.has((ty + dy) * W.W + tx + dx)) near = true; if (near) continue;
    const a = px(G.ground, tx, ty, 16, 16), b = px(G.floodGround, tx, ty, 16, 16); n++; if (a[0] !== b[0] || a[1] !== b[1] || a[2] !== b[2]) diff++; }
  ok(`longe do rio o chão da cheia é igual ao normal (${diff} diferentes em ${n})`, n > 10 && diff === 0); }

// ---------- a água anda ----------
const mkc = (w, h) => document.createElement('canvas');
const frame = (anim, t, cx, cy) => { const c = mkc(), g = c.getContext('2d'); c.width = 160; c.height = 96; g.fillStyle = '#204060'; g.fillRect(0, 0, 160, 96); g.save(); g.translate(-cx, -cy); anim.draw(g, cx, cy, 160, 96, t); g.restore(); return g.getImageData(0, 0, 160, 96).data; };
{ const st = G.waterF.styleOf(spot.i); ok(`a água da cheia tem estilo próprio (${st}) com o sentido do rio`, /^D[1-8]$/.test(st) && +st.slice(1) === fv.flow[spot.i]); }
{ const cx = (spot.x - 2) * T, cy = (spot.y - 1) * T; const a = frame(G.waterF, 0, cx, cy), b = frame(G.waterF, 2.5, cx, cy); let d = 0;
  for (let y = 32; y < 64; y++) for (let x = 64; x < 96; x++) { const k = (y * 160 + x) * 4; if (a[k] !== b[k] || a[k + 1] !== b[k + 1] || a[k + 2] !== b[k + 2]) d++; }
  ok(`a margem alagada ANDA (${d} pixels mudam entre t=0 e t=2,5 s no tile dela)`, d > 20); }
{ // mais devagar que o rio: no mesmo sentido, a textura da cheia rola menos px por segundo
  const fake = (kind) => ({ ...fv, waterKind: fv.waterKind.map(() => kind), flow: fv.flow.map(() => 3) });
  const roll = (kind) => { const an = new WaterAnimator(fake(kind), G.assets, { reuseLayers: false }); const c = mkc(); c.width = 96; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#204060'; g.fillRect(0, 0, 96, 96); an.paintStyle(g, (kind === WK.FLOOD ? 'D' : 'R') + '3', 0, 0, 96, 96, 0); const a = g.getImageData(0, 0, 96, 96).data; g.fillRect(0, 0, 96, 96); an.paintStyle(g, (kind === WK.FLOOD ? 'D' : 'R') + '3', 0, 0, 96, 96, 4); const b = g.getImageData(0, 0, 96, 96).data;
    // o 'S' (para baixo) anda em y: acha o deslocamento vertical que casa as duas imagens
    let best = 0, bs = -1; for (let s = 0; s <= 120; s++) { let m = 0; for (let y = 0; y < 90; y++) for (let x = 0; x < 96; x += 2) { const k0 = (y * 96 + x) * 4, k1 = (((y + s) % 96) * 96 + x) * 4; if (a[k0 + 2] === b[k1 + 2] && a[k0] === b[k1]) m++; } if (m > bs) { bs = m; best = s; } } return best; };
  const rr = roll(WK.RIVER), ff = roll(WK.FLOOD);
  ok(`a cheia corre mais devagar que o rio (em 4 s o rio rolou ~${rr} px e a cheia ~${ff} px)`, rr > ff && ff > 0, `${rr} x ${ff}`); }

// ---------- barro ----------
{ const cx = (spot.x - 2) * T, cy = (spot.y - 1) * T; G.waterF.mud = 0; const a = frame(G.waterF, 1, cx, cy); G.waterF.mud = 0.3; const b = frame(G.waterF, 1, cx, cy); G.waterF.mud = 0;
  const water = ((2 * 32 + 16) * 160 + (2 * 32 + 16)) * 4;   // meio do tile do rio (2 tiles à direita do alagado, 1 acima)
  const dW = Math.abs(a[water] - b[water]) + Math.abs(a[water + 1] - b[water + 1]) + Math.abs(a[water + 2] - b[water + 2]);
  ok(`o barro tinge a água (diferença ${dW} no meio de um tile de água)`, dW > 10); }
{ // o barro não passa para a terra: no tile de fora (fundo do teste, sem água) nada muda
  const an = new WaterAnimator({ ...fv, terrain: fv.baseTerrain.map(() => TR.GRASS), waterKind: fv.waterKind.map(() => 0) }, G.assets, { reuseLayers: false }); an.mud = 0.3;
  const c = mkc(); c.width = 64; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#204060'; g.fillRect(0, 0, 64, 64); an.draw(g, 0, 0, 64, 64, 1); const d = g.getImageData(0, 0, 64, 64).data;
  ok('sem água não há barro (só desenha onde é água)', d[0] === 0x20 && d[1] === 0x40 && d[2] === 0x60); }
G.render(); ok(`o jogo acerta o barro a cada quadro (nível ${G.river.level.toFixed(2)} -> ${G.water.mud.toFixed(2)})`, Math.abs(G.water.mud - G.muddyLevel()) < 1e-9 && G.water.mud > 0.05);

// ---------- o desenho completo ----------
{ P.x = spot.x * T + 16; P.y = spot.y * T + 30; G.camera.snapTo(P.x, P.y, vw, vh); step(2);
  const ctx = G.renderer.canvas.getContext('2d'), o = ctx.drawImage.bind(ctx), calls = []; ctx.drawImage = (im, ...a) => { calls.push(im); return o(im, ...a); };
  G.render(); ctx.drawImage = o;
  const flood = new Set(Object.keys(G.assets).filter(k => /^flood/.test(k)).map(k => G.assets[k]).filter(Boolean));
  ok('na cheia o jogo NÃO desenha mais as peças paradas (a cheia é água)', !calls.some(im => flood.has(im)));
  ok('o chão da cheia entra no quadro (um desenho por pedaço visível)', calls.some(im => G.floodGround.cache.has([...G.floodGround.cache.keys()][0]) && [...G.floodGround.cache.values()].includes(im)));
  ok('o quadro desenha os dois chãos só enquanto a cheia aparece (fa=1: chão normal + chão da cheia por cima)', [...G.ground.cache.values()].some(im => calls.includes(im)));
}
{ // colisão e profundidade não mudam: ainda é água na perna
  const i = spot.i; P.x = (i % W.W) * T + 16; P.y = ((i / W.W) | 0) * T + 22; step(2);
  ok('a margem alagada continua sendo água na perna (a colisão e a profundidade são as de antes)', P.inWater && G.waterDepthAt(P.x, P.y) === 1);
  ok('o mundo e o save não guardam a vista da cheia', !JSON.stringify(G.serialize()).includes('"floodGround"') && W.terrain === fv.baseTerrain); }
{ // a cor de profundidade (tile inteiro) não pode clarear a grama dentro dos tiles de borda da cheia
  const fvw = G._fv, edge = [], full = [];
  for (const i of G.ringSet) { const x = i % W.W, y = (i / W.W) | 0; if (x < 3 || y < 3 || x > W.W - 4 || y > W.H - 4) continue; let all = true;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (fvw.terrain[(y + dy) * W.W + x + dx] !== TR.WATER) all = false;
    (all ? full : edge).push(i); }
  const probe = (list) => { let shaded = 0, n = 0; for (const i of list.slice(0, 40)) { const x = i % W.W, y = (i / W.W) | 0, c = mkc(); c.width = 96; c.height = 96; const g = c.getContext('2d'); g.save(); g.translate(-(x - 1) * T, -(y - 1) * T); G.drawWaterDepth(g, (x - 1) * T, (y - 1) * T, 96, 96); g.restore(); const d = g.getImageData(48, 48, 1, 1).data; n++; if (d[3] > 0) shaded++; } return [shaded, n]; };
  G._fa = 1; const [se, ne] = probe(edge), [sf, nf] = probe(full);
  ok(`tiles de BORDA da cheia não recebem a cor de profundidade (${se} de ${ne} com cor); o miolo recebe (${sf} de ${nf})`, ne > 5 && se === 0 && nf > 5 && sf > 0); }
// ---------- sem cheia: nada muda ----------
calm(); step(400);
ok('com o rio baixo o chão e a água voltam ao normal (fa=0)', G._fa === 0 && !G.river.flooded);
{ const built = G.floodGround.built; G.render(); step(5); ok('sem cheia o jogo não constrói chão da cheia à toa', G.floodGround.built === built); }

console.log(R.map(([c, n, e]) => `${c ? 'OK   ' : 'FALHA'} | ${n}${e && !c ? ' | ' + e : ''}`).join('\n'));
const f = R.filter(r => !r[0]).length; console.log(`\n${R.length - f} de ${R.length} verificações passaram${f ? ` | ${f} FALHAS` : ''}.`); process.exit(f ? 1 : 0);
