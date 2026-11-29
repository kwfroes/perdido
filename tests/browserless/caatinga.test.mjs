// Sprites da CAATINGA convertidos (tools/build_caatinga_assets.py): animais, plantas, chão sem emenda e ícones.
// Confere os ARQUIVOS (tamanho, quadros, base na última linha, sem pedaços soltos, sem emenda) e que o jogo real os carrega junto dos
// animais antigos. Ainda NÃO há bioma, spawn nem item: isto só garante que a arte está pronta e que nada do que existia quebrou.
//   node tests/browserless/caatinga.test.mjs
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import fs from 'fs';
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
let skia;
for (const base of [ROOT + 'node_modules/', '/opt/oai-docgen/node_modules/']) { try { skia = createRequire(base)('skia-canvas'); break; } catch { /* tenta o próximo */ } }
if (!skia) { console.error('skia-canvas não encontrado. Rode: npm install --no-save skia-canvas'); process.exit(2); }
const { CAATINGA_ANIMALS, CAATINGA_PROPS, CAATINGA_SEASONAL, CAATINGA_GROUND, CAATINGA_ICONS } = await import('../../js/data/caatingaSprites.js');
const { ANIMAL_SPRITES } = await import('../../js/data/animalSprites.js');
const R = []; const ok = (n, c, e = '') => R.push([c, n, e]);

const pixels = async (file) => { const im = await skia.loadImage(ROOT + file), c = new skia.Canvas(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0); return { w: im.width, h: im.height, d: g.getImageData(0, 0, im.width, im.height).data }; };
const alphaAt = (p, x, y) => p.d[(y * p.w + x) * 4 + 3];
const opaque = (p, x0, y0, x1, y1) => { let n = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (alphaAt(p, x, y) > 0) n++; return n; };
const pieces = (p, x0, x1) => {                                  // pedaços (8 vizinhos) das partes opacas de um quadro
  const w = x1 - x0, seen = new Uint8Array(w * p.h); let n = 0;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < w; x++) { if (seen[y * w + x] || alphaAt(p, x0 + x, y) === 0) continue; n++; const st = [[x, y]]; seen[y * w + x] = 1;
    while (st.length) { const [cx, cy] = st.pop(); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= p.h || seen[ny * w + nx] || alphaAt(p, x0 + nx, ny) === 0) continue; seen[ny * w + nx] = 1; st.push([nx, ny]); } } }
  return n; };

// ---------- animais ----------
const WANT = { cascavel: 10, escorpiao: 8, sarue: 13, tatu_bola: 10, calango: 9 };
const NAMES = { cascavel: ['walk0', 'rest', 'coil', 'alert', 'rattle', 'strike', 'recoil'], escorpiao: ['walk0', 'idle', 'alert', 'sting', 'rest'], sarue: ['walk0', 'idle', 'eat', 'hiss', 'sleep', 'dead', 'baby_walk'], tatu_bola: ['walk0', 'idle', 'alert', 'curl', 'ball', 'uncurl'], calango: ['walk0', 'idle', 'display', 'alert', 'sprint'] };
ok(`os 5 animais da Caatinga estão no arquivo gerado (${Object.keys(CAATINGA_ANIMALS).join(', ')})`, Object.keys(WANT).every(k => CAATINGA_ANIMALS[k]));
for (const [k, n] of Object.entries(WANT)) {
  const m = CAATINGA_ANIMALS[k], [cw, ch] = m.cell, p = await pixels(`assets/animals/${k}.png`);
  ok(`${k}: ${n} quadros nomeados e tira de ${cw * n}x${ch} px (célula ${cw}x${ch})`, m.frames.length === n && NAMES[k].every(f => m.frames.includes(f)) && p.w === cw * n && p.h === ch, `${p.w}x${p.h}`);
  let vazios = 0, semBase = 0, tocaBorda = 0;
  for (let i = 0; i < n; i++) { const x0 = i * cw, x1 = x0 + cw;
    if (opaque(p, x0, 0, x1, ch) < 20) vazios++; if (opaque(p, x0, ch - 1, x1, ch) === 0) semBase++; if (opaque(p, x0, 0, x0 + 1, ch) + opaque(p, x1 - 1, 0, x1, ch) > 0) tocaBorda++; }
  ok(`${k}: todos os quadros têm desenho, base na última linha e folga nas laterais (vazios ${vazios}, sem base ${semBase}, encostando ${tocaBorda})`, !vazios && !semBase && !tocaBorda);
}
{ const m = CAATINGA_ANIMALS.tatu_bola, p = await pixels('assets/animals/tatu_bola.png'), [cw] = m.cell, i = m.frames.indexOf('alert'); const np = pieces(p, i * cw, (i + 1) * cw);
  ok(`tatu-bola, quadro "alert": sem os tracinhos de exclamação soltos (${np} pedaço)`, np === 1); }
{ const m = CAATINGA_ANIMALS.cascavel, p = await pixels('assets/animals/cascavel.png'), [cw] = m.cell, w = (f) => { const i = m.frames.indexOf(f); let mx = 0, mn = cw; for (let x = 0; x < cw; x++) if (opaque(p, i * cw + x, 0, i * cw + x + 1, p.h)) { mx = Math.max(mx, x); mn = Math.min(mn, x); } return mx - mn + 1; };
  ok(`cascavel: o bote (${w('strike')} px) é bem mais comprido que ela enrolada (${w('coil')} px)`, w('strike') > 1.6 * w('coil')); }
{ const old = ['jabuti', 'jabuti_f', 'teiu', 'cururu', 'girino', 'sanhaco', 'garca', 'coruja', 'morcego', 'gato'];
  ok('os 10 animais antigos continuam no mapa de sprites, e os 5 novos foram juntados a eles', old.every(k => ANIMAL_SPRITES[k]) && Object.keys(WANT).every(k => ANIMAL_SPRITES[k] === CAATINGA_ANIMALS[k]) && Object.keys(ANIMAL_SPRITES).length === 15); }

// ---------- plantas, rochas e restos ----------
{ const names = Object.keys(CAATINGA_PROPS); let bad = [];
  for (const n of names) { const [w, h] = CAATINGA_PROPS[n], p = await pixels(`assets/caatinga/${n}.png`);
    if (p.w !== w || p.h !== h) { bad.push(`${n}: arquivo ${p.w}x${p.h}, lista ${w}x${h}`); continue; }
    if (!opaque(p, 0, h - 4, w, h)) bad.push(`${n}: sem base nas 4 últimas linhas`);
    let l = w, r = 0; for (let x = 0; x < w; x++) for (let y = h - 4; y < h; y++) if (alphaAt(p, x, y) > 0) { l = Math.min(l, x); r = Math.max(r, x); }
    if (Math.abs((l + r) / 2 - (w - 1) / 2) > 1.5) bad.push(`${n}: base fora do centro`); }
  ok(`${names.length} plantas/rochas/restos: arquivo, tamanho, base nas últimas linhas e centrada (${bad.length ? bad.join('; ') : 'ok'})`, names.length === 29 && !bad.length); }
{ let bad = [];
  for (const [seca, chuva] of Object.entries(CAATINGA_SEASONAL)) { const a = CAATINGA_PROPS[seca], b = CAATINGA_PROPS[chuva]; if (!a || !b) bad.push(`${seca}->${chuva}: falta arquivo`); else if (Math.abs(a[1] - b[1]) > 1) bad.push(`${seca} (${a[1]}) x ${chuva} (${b[1]}): alturas diferentes`); }
  ok(`${Object.keys(CAATINGA_SEASONAL).length} pares seca -> chuva com a MESMA altura (a troca por estação não pula) ${bad.join('; ')}`, Object.keys(CAATINGA_SEASONAL).length === 7 && !bad.length); }
{ let n = 0; for (const k of ['umbuzeiro_seco', 'arbusto_chuva']) { const p = await pixels(`assets/caatinga/${k}.png`); for (let i = 0; i < p.w * p.h; i++) if (p.d[i * 4 + 3] && p.d[i * 4] > 225 && p.d[i * 4 + 1] > 225 && p.d[i * 4 + 2] > 225) n++; }
  ok(`sem restos do fundo branco entre os galhos (${n} pixels brancos)`, n === 0); }
{ const d = await pixels('assets/caatinga/arvore_morta_g.png'); const g = CAATINGA_PROPS.arvore_morta_g; ok(`a árvore morta grande tem ${g[1]} px de altura (a do jogo, tree_dead, tem 98)`, g[1] >= 90 && g[1] <= 115 && d.h === g[1]); }

// ---------- chão ----------
{ const p = await pixels(CAATINGA_GROUND.file), T = CAATINGA_GROUND.tile;
  ok(`chão: ${p.w}x${p.h} px = 3x3 blocos de ${T} px, todos opacos`, p.w === 96 && p.h === 96 && opaque(p, 0, 0, 96, 96) === 96 * 96);
  const lum = (x, y) => { const i = (y * 96 + x) * 4; return [p.d[i], p.d[i + 1], p.d[i + 2]]; }, df = (a, b) => (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2])) / 3;
  const errs = []; for (let t = 0; t < 9; t++) { const ox = (t % 3) * T, oy = Math.floor(t / 3) * T; let wrap = 0, inner = 0, ni = 0;
    for (let k = 0; k < T; k++) { wrap += df(lum(ox, oy + k), lum(ox + T - 1, oy + k)) + df(lum(ox + k, oy), lum(ox + k, oy + T - 1)); }
    for (let y = 0; y < T; y++) for (let x = 1; x < T; x++) { inner += df(lum(ox + x, oy + y), lum(ox + x - 1, oy + y)); ni++; }
    for (let y = 1; y < T; y++) for (let x = 0; x < T; x++) { inner += df(lum(ox + x, oy + y), lum(ox + x, oy + y - 1)); ni++; }
    errs.push(wrap / (2 * T) - inner / ni); }
  ok(`os 9 blocos não têm emenda: a borda oposta difere no máximo ${Math.max(...errs).toFixed(1)} a mais que dois pixels vizinhos de dentro`, Math.max(...errs) < 2.5, errs.map(e => e.toFixed(1)).join(' '));
  const mean = (t) => { let s = [0, 0, 0]; const ox = (t % 3) * T, oy = Math.floor(t / 3) * T; for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const c = lum(ox + x, oy + y); s[0] += c[0]; s[1] += c[1]; s[2] += c[2]; } return s.map(v => v / (T * T)); };
  const green = (t) => { let n = 0; const ox = (t % 3) * T, oy = Math.floor(t / 3) * T; for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const c = lum(ox + x, oy + y); if (c[1] > c[0] && c[1] > c[2] + 15) n++; } return n; };
  const g0 = [0, 1, 2].map(green), g2 = [6, 7, 8].map(green);
  ok(`só a 3ª linha (terra com brotos) tem verde (px verdes: terra ${g0.join('/')}, brotos ${g2.join('/')})`, g0.every(n => n === 0) && g2.every(n => n > 3));
  const m0 = mean(0), m3 = mean(3); ok(`a terra rachada é mais clara que a terra batida (${Math.round(m3[0])} x ${Math.round(m0[0])} de vermelho): dá para ler a diferença`, m3[0] > m0[0] + 8); }

// ---------- ícones ----------
{ const n = Object.keys(CAATINGA_ICONS).length; let bad = [];
  for (const [k, [w, h]] of Object.entries(CAATINGA_ICONS)) { const p = await pixels(`assets/items/${k}.png`); if (p.w !== w || p.h !== h || h > 22 || w > 28) bad.push(k); }
  ok(`${n} ícones de inventário com no máximo 22 px de altura (como os do jogo) ${bad.join(', ')}`, n === 5 && !bad.length); }

// ---------- o jogo real carrega tudo ----------
const { G } = await import('./harness.mjs');
{ const missing = Object.keys(ANIMAL_SPRITES).filter(k => !G.assets.animals[k] || !G.assets.animalsFlipped[k]);
  ok(`o jogo carrega as 15 tiras de animais (e as espelhadas) no começo da partida (faltando: ${missing.join(', ') || 'nenhuma'})`, !missing.length);
  const c = CAATINGA_ANIMALS.sarue, im = G.assets.animals.sarue; ok(`a tira do saruê carregada no jogo tem ${im.width}x${im.height} px`, im.width === c.cell[0] * c.frames.length && im.height === c.cell[1]); }
{ const before = G.fauna.animals.length; for (let i = 0; i < 200; i++) G.update(1 / 60); ok(`a partida roda 200 quadros com a fauna de sempre (${before} animais) sem erro`, G.fauna.animals.length === before); }

console.log(R.map(([c, n, e]) => `${c ? 'OK   ' : 'FALHA'} | ${n}${e && !c ? ' | ' + e : ''}`).join('\n'));
const f = R.filter(r => !r[0]).length; console.log(`\n${R.length - f} de ${R.length} verificações passaram${f ? ` | ${f} FALHAS` : ''}.`); process.exit(f ? 1 : 0);
