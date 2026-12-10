// Abelhas: 10 por colmeia, todas em movimento; 4 ficam perto de casa e 6 vão às flores num raio, pairam e voltam; só de dia.
// Confere também o que aparece NA TELA (pixels do quadro) e que o sprite da colmeia não traz abelhas pintadas.
//   node tests/browserless/bees.test.mjs
process.env.CODE = process.env.CODE || 'V2-E-K7QM-3XZP'; process.env.W = process.env.W || '640'; process.env.H = process.env.H || '360';
const { step, G, mainCanvasRef } = await import('./harness.mjs');
import { execSync } from 'child_process';
import { beesAt, findFlowers, beeMode, BEES } from '../../js/game/bees.js';
const R = []; const ok = (n, c, e = '') => R.push([c, n, e]);
const ctx = G.renderer.canvas.getContext('2d'), vw = G.renderer.width, vh = G.renderer.height;
// ---- o sprite da colmeia não traz abelhas pintadas (eram 5, paradas) ----
{ const out = execSync(`python3 -c "
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
for n in ['hive_busy', 'hive_quiet']:
    a = np.array(Image.open('assets/environment/%s.png' % n).convert('RGBA'))[:, :, 3] > 0; print(ndi.label(a, structure=np.ones((3, 3)))[1], end=' ')"`, { cwd: new URL('../../', import.meta.url).pathname }).toString().trim().split(' ');
  ok(`o sprite da colmeia ocupada é só o tronco (${out[0]} peça; antes eram 6, com 5 abelhas pintadas paradas)`, out[0] === '1' && out[1] === '1'); }
step(3); G.terminal.run('clima aberto'); G.terminal.run('manha');
const hives = G.objects.filter(o => o.type === 'hive_busy'); ok(`há colmeias ocupadas neste mundo (${hives.length})`, hives.length >= 1);
const stat = hives.map(h => ({ h, f: findFlowers(G.index, h.x, h.y) })); const hive = stat.sort((a, b) => b.f.length - a.f.length)[0].h;
ok(`${stat.filter(s => s.f.length === 0).length} de ${hives.length} colmeias não têm flor nem erva no raio (ali as abelhas procuram pelo ar)`, true);
const H = { x: hive.x, y: hive.y }, flowers = findFlowers(G.index, H.x, H.y);
ok(`flores no raio de ${BEES.RADIUS} px em volta da colmeia (${flowers.length} achadas; todas dentro do raio)`, flowers.length >= 3 && flowers.every(f => f.d <= BEES.RADIUS));
const at = (t, mode = 'full', fl = flowers) => beesAt(H, fl, t, mode);
ok('10 abelhas por colmeia (4 de casa e 6 campeiras)', at(0).length === 10 && at(0).filter(b => b.kind === 'home').length === 4 && at(0).filter(b => b.kind === 'forager').length === 6);
{ let still = 0; for (let t = 5; t < 65; t += 1.7) { const a = at(t), b = at(t + 0.4); a.forEach((p, i) => { if (Math.hypot(p.x - b[i].x, p.y - b[i].y) < 0.25) still++; }); }
  ok(`nenhuma abelha fica parada (${still} amostras paradas de 350)`, still < 12, `${still}`); }
{ const maxD = new Array(10).fill(0), minD = new Array(10).fill(1e9); for (let t = 0; t < 120; t += 0.25) at(t).forEach((p, i) => { const d = Math.hypot(p.x - H.x, p.y - (H.y - 16)); maxD[i] = Math.max(maxD[i], d); minD[i] = Math.min(minD[i], d); });
  ok(`as 4 de casa nunca passam de 40 px da colmeia (máx. ${Math.round(Math.max(...maxD.slice(0, 4)))} px)`, Math.max(...maxD.slice(0, 4)) < 40);
  ok(`as 6 campeiras se afastam bastante (>= 3 passam de 80 px) mas ficam no raio de ${BEES.RADIUS} px (máx. ${Math.round(Math.max(...maxD))} px)`, maxD.slice(4).filter(d => d > 80).length >= 3 && Math.max(...maxD) <= BEES.RADIUS + 14);
  ok('as campeiras também voltam para casa (chegam a menos de 40 px entre as saídas)', minD.slice(4).every(d => d < 40)); }
{ const landed = new Set(); let dwell = 0; for (let t = 0; t < 180; t += 0.2) at(t).forEach(p => { if (p.state === 'flower') { const g = Math.min(...flowers.map(f => Math.hypot(f.x - p.x, f.y - p.y))); if (g < 7) { landed.add(p.i); dwell++; } } });
  ok(`as campeiras pairam em cima de flores reais (${landed.size} de 6 chegaram a menos de 7 px; ${dwell} amostras)`, landed.size >= 5 && dwell > 60);
  const states = new Set(); for (let t = 0; t < 120; t += 0.5) at(t).forEach(p => states.add(p.state)); ok(`o ciclo completo acontece (${[...states].join(', ')})`, ['out', 'flower', 'back', 'home'].every(s => states.has(s))); }
{ const st = new Set(); let far = 0; for (let t = 0; t < 120; t += 0.5) at(t, 'full', []).forEach(p => { st.add(p.state); if (Math.hypot(p.x - H.x, p.y - H.y) > 60) far++; });
  ok(`sem flores no raio as campeiras procuram pelo ar (${far} amostras longe)`, st.has('search') && far > 100); }
{ let worst = 0; for (let k = 0; k < 4; k++) { let prev = at(k * 31.3); for (let t = k * 31.3 + 1 / 60; t < k * 31.3 + 60; t += 1 / 60) { const cur = at(t); cur.forEach((p, i) => { worst = Math.max(worst, Math.hypot(p.x - prev[i].x, p.y - prev[i].y)); }); prev = cur; } }
  ok(`sem teletransporte: o maior passo de uma abelha em 1/60 s é ${worst.toFixed(2)} px`, worst < 3, `${worst}`); }
ok('a mesma hora dá as mesmas posições (sem sorteio solto)', JSON.stringify(at(42.5)) === JSON.stringify(at(42.5)));
ok('colmeias diferentes voam diferente', JSON.stringify(beesAt({ x: H.x + 500, y: H.y }, flowers, 42.5, 'full')) !== JSON.stringify(at(42.5)));
ok('de dia com céu aberto: modo cheio', beeMode(G) === 'full');
G.terminal.run('noite'); ok('à noite: nenhuma (estão na colmeia)', beeMode(G) === 'none' && beesAt(H, flowers, 3, beeMode(G)).length === 0); G.terminal.run('manha');
G.terminal.run('clima chuva'); step(60); ok('chuva fraca: só as 4 de casa', beeMode(G) === 'light' && at(5, 'light').every(b => b.kind === 'home'));
G.terminal.run('clima trovoada'); step(60); ok('trovoada: nenhuma', beeMode(G) === 'none'); G.terminal.run('clima aberto'); G.terminal.run('manha'); for (let i = 0; i < 400 && beeMode(G) !== 'full'; i++) step(1);
// ---- O QUE APARECE NA TELA: pixels do quadro desenhado pelo jogo, em instantes diferentes ----
{ G.player.x = H.x; G.player.y = H.y + 60; G.camera.snapTo(G.player.x, G.player.y, vw, vh); step(4);
  const mc = mainCanvasRef.getContext('2d'), cx = Math.round(H.x - G.camera.x), cy = Math.round(H.y - G.camera.y), X0 = Math.max(0, cx - 110), Y0 = Math.max(0, cy - 120), RW = Math.min(220, vw - X0), RH = Math.min(150, vh - Y0);
  const yellow = (px) => { let n = 0; for (let i = 0; i < px.length; i += 4) if (px[i] > 225 && px[i + 1] > 170 && px[i + 1] < 215 && px[i + 2] < 90) n++; return n; };
  const frames = []; for (let k = 0; k < 6; k++) { G.time += 2.3; step(2); frames.push(mc.getImageData(X0, Y0, RW, RH).data); }
  const counts = frames.map(yellow); ok(`a tela mostra as abelhas amarelas ao lado da colmeia (${counts.join(', ')} px amarelos por quadro; cada abelha tem 4 px amarelos, então 12 já são 3 abelhas à vista)`, counts.every(n => n >= 12), counts.join());
  let changed = 0; for (let k = 1; k < frames.length; k++) { let d = 0; for (let i = 0; i < frames[k].length; i += 4) if (Math.abs(frames[k][i] - frames[k - 1][i]) + Math.abs(frames[k][i + 1] - frames[k - 1][i + 1]) > 120) d++; changed += d > 40 ? 1 : 0; }
  ok(`as abelhas MUDAM de lugar de um quadro para o outro (${changed} de ${frames.length - 1} pares de quadros diferem)`, changed >= frames.length - 2);
  // a colmeia ocupada, sem abelhas pintadas: tirando as animadas, o que sobra do quadro em volta é o tronco
  let bodies = 0, wings = 0; const o = ctx.fillRect.bind(ctx); ctx.fillRect = (x, y, w, h) => { if (w === 4 && h === 2) bodies++; if ((w === 3 && h === 1) || (w === 2 && h === 2)) wings++; return o(x, y, w, h); };
  G.drawBees(ctx, G.camera.x, G.camera.y, vw, vh); ctx.fillRect = o; ok(`a tela desenha as 10 abelhas por colmeia visível (${bodies} corpos de 4x2 px, ${wings} pares de asa)`, bodies >= 10 && bodies % 10 === 0 && wings >= 10); }
console.log(R.map(([c, n, e]) => `${c ? 'OK   ' : 'FALHA'} | ${n}${e && !c ? ' | ' + e : ''}`).join('\n'));
const fl = R.filter(r => !r[0]).length; console.log(`\n${R.length - fl} de ${R.length} verificações passaram${fl ? ` | ${fl} FALHAS` : ''}.`); process.exit(fl ? 1 : 0);
