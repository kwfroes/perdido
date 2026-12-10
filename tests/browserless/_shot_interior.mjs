// utilitário (não é teste): captura o interior das 3 casas com móveis.  SHOTS=pasta TAG=nome node tests/browserless/_shot_interior.mjs
const { step, tap, shot, G } = await import('./harness.mjs');
import { STAGE_BY_TYPE } from '../../js/data/items.js';
const TAG = process.env.TAG || 'x';
const P = G.player;
step(3); G.terminal.run('clima aberto'); G.terminal.run('hora 12'); G.gain = () => null;
const free = (x, y, r = 150) => { for (let dy = -r; dy <= r; dy += 30) for (let dx = -r; dx <= r; dx += 30) if (!G.footFreeOnLand(x + dx, y + dy)) return false; return !G.index.near(x - r, y - r, x + r, y + r, []).some(o => o.hit); };
let S = null; for (let r = 0; r < 5000 && !S; r += 32) for (let a = 0; a < 6.28 && !S; a += 0.3) { const x = G.world.start.x + Math.cos(a) * r, y = G.world.start.y + Math.sin(a) * r; if (free(x, y)) S = [Math.round(x), Math.round(y)]; }
const all = (h) => { const st = []; let t = G.nextStage(h); while (t) { st.push(STAGE_BY_TYPE[t]); t = { casa_2: 'casa_3', casa_3: 'casa', oca_2: 'oca_3', oca_3: 'oca_4', palafita_2: 'palafita_3', palafita_3: 'palafita_4' }[t]; } return st; };
const finish = (h) => { for (const st of all(h)) G.buildDone({ stage: st, home: h }); };
const put = (kit, x, y) => { G.items[kit] = 1; if (G.startPlacing(kit) === false) return false; G.placing.x = x * 32 + 16; G.placing.y = y * 32 + 26; G.placing.ok = true; tap('KeyE'); step(2); return true; };
let k = 0;
for (const [type, style] of [['casa_1', 'quilombola'], ['oca_1', 'indigena'], ['palafita_1', 'ribeirinho']]) {
  const x = S[0] + (k++) * 300, y = S[1];
  G.homes.length; G.placeHome(type, x, y); const H = G.homes.find(h => h.type === type); finish(H);
  if (style === 'ribeirinho') { /* palafita exige água: entra direto pela API */ }
  G.enterHouse(H); step(3);
  put('kit_cama', 2, 3); put('kit_bau', 7, 3); put('kit_bancada', 6, 4); put('kit_jirau', 4, 2.7); put('kit_talha', 1.6, 2.9); if (style === 'indigena') put('kit_fogueira', 4, 4.2); else put('kit_fogao', 3, 4.6);
  G.terminal.run('hora 12'); step(30);
  await shot(`${TAG}_${style}`);
  G.leaveHouse(true); step(2);
}
process.exit(0);
