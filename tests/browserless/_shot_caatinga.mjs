// utilitário (não é teste): captura a Caatinga seca e na chuva.  CODE=V3-E-T4 SHOTS=pasta TAG=nome node tests/browserless/_shot_caatinga.mjs
const { step, tap, shot, G } = await import('./harness.mjs');
const TAG = process.env.TAG || 'c'; const P = G.player, W = G.world;
console.log('zonas', W.zones.length, W.zones.map(z => z.size).join('/'), 'versão', W.version);
const z = W.zones[0]; let spot = null, best = -1;
const cat = /^(mandacaru|xique|palmat|macamb|catingu|umbu|juaz|lajedo|arvore_morta|arbusto|coroa|cacto|tronco)/;
for (let k = 0; k < 400; k++) { const tx = z.x0 + Math.floor(Math.random() * (z.x1 - z.x0)), ty = z.y0 + Math.floor(Math.random() * (z.y1 - z.y0)); if (!W.zone[ty * W.W + tx] || !G.footFreeOnLand(tx * 32 + 16, ty * 32 + 20)) continue;
  const n = G.index.near(tx * 32 - 200, ty * 32 - 120, tx * 32 + 232, ty * 32 + 160, []).filter(o => cat.test(o.type)).length; if (n > best) { best = n; spot = [tx * 32 + 16, ty * 32 + 20]; } }
P.x = spot[0]; P.y = spot[1]; step(3);
G.terminal.run('clima aberto'); G.terminal.run('hora 12');
G.terminal.run('estacao seca'); step(40); await shot(`${TAG}_seca`);
G.terminal.run('estacao chuvas'); step(40); await shot(`${TAG}_chuvas`);
G.terminal.run('estacao trovoadas'); G.terminal.run('clima aberto'); step(40); await shot(`${TAG}_trovoadas`);
console.log('inCaatinga', G.inCaatinga(), 'animais perto', G.fauna.animals.filter(a => Math.hypot(a.x - P.x, a.y - P.y) < 600).map(a => a.species).join(','));
process.exit(0);
