// 0.2.2 — T apaga/acende a luz que você leva (tocha e lanterna).   node tests/browserless/light.test.mjs
const { step, tap, G } = await import('./harness.mjs');
import { Session } from '../../js/game/session.js';
const R = []; const ok = (n, c, e = '') => R.push([c, n, e]);
const fresh = (o = {}) => new Session({ world: G.world, assets: G.assets, renderer: G.renderer, input: G.input, onCopy: async () => {}, ...o });
const clear = () => { for (const k of Object.keys(G.items)) delete G.items[k]; G.torch = null; G.stub = null; G.lanternOff = false; G.ensureDur(); };
step(3); G.terminal.run('clima aberto'); G.terminal.run('hora 12');
const T = () => { tap('KeyT'); step(2); };

// ---- só tocha ----
clear(); G.items.tocha = 2; G.lightTorch(); const l0 = G.torch.left;
ok('tocha acesa: raio de luz 1', G.lightRadius() === 1);
T(); ok('T apaga a tocha e guarda o que sobrou', !G.torch && G.stub && G.stub.left > 0 && G.stub.left <= l0 && G.lightRadius() === 0);
T(); ok('T de novo reacende a mesma tocha, continuando dali', G.torch && G.torch.left > 0 && !G.stub && G.lightRadius() === 1);
// ---- só lanterna ----
clear(); G.items.lanterna = 1;
ok('lanterna: acesa por padrão (raio 1,25)', G.lanternOn() === true && G.lightRadius() === 1.25);
T(); ok('T apaga a lanterna (antes o T não fazia nada com ela): sem luz', G.lanternOn() === false && G.lightRadius() === 0 && /apagou a lanterna/.test(G.state.toast.text), G.state.toast.text);
T(); ok('T acende a lanterna de novo', G.lanternOn() === true && G.lightRadius() === 1.25 && /acendeu a lanterna/.test(G.state.toast.text));
// ---- lanterna + tocha acesa: era o caso que "não apagava" ----
clear(); G.items.lanterna = 1; G.items.tocha = 2; G.torch = { left: 150 };
const t0 = G.torch.left; G.torchStep(60); ok('com a lanterna acesa a tocha não queima (não gasta à toa)', G.torch.left === t0);
T(); ok('T apaga TUDO de uma vez: tocha guardada (stub) e lanterna apagada', !G.torch && G.stub && G.stub.left === 150 && G.lanternOn() === false && G.lightRadius() === 0 && /tocha e a lanterna/.test(G.state.toast.text), G.state.toast.text);
T(); ok('T seguinte acende a lanterna (a tocha apagada continua guardada)', G.lanternOn() && G.stub && G.stub.left === 150 && !G.torch);
// ---- lanterna apagada: dá para usar a tocha ----
clear(); G.items.lanterna = 1; G.items.tocha = 1; G.lanternOff = true;
ok('lanterna apagada: acender a tocha funciona (a HUD mostra a tocha)', G.lightTorch() === true && G.torch && G.lightRadius() === 1);
const l1 = G.torch.left; G.torchStep(30); ok('e a tocha queima normalmente', G.torch.left === l1 - 30);
clear(); G.items.lanterna = 1; G.items.tocha = 1; ok('lanterna acesa: acender a tocha avisa que a lanterna já ilumina e que T a apaga', G.lightTorch() === false && /T apaga/.test(G.state.toast.text), G.state.toast.text);
// ---- sem luz nenhuma ----
clear(); G.items.tocha = 0; delete G.items.tocha; T(); ok('sem tocha, lanterna nem toco: avisa em vez de ficar mudo', /Sem luz/.test(G.state.toast.text), G.state.toast.text);
// ---- save ----
clear(); G.items.lanterna = 1; G.lanternOff = true; const S = JSON.parse(JSON.stringify(G.serialize())); ok('save guarda a lanterna apagada', S.lanternOff === true);
{ const S2 = fresh({ save: S }); ok('carregar: a lanterna continua apagada', S2.lanternOff === true && S2.lightRadius() === 0, String(S2.lanternOff)); S2.terminal.dispose();
  const S3 = fresh({ save: { ...S, lanternOff: undefined } }); S3.items.lanterna = 1; ok('save antigo (sem o campo): lanterna acesa', S3.lanternOff === false && S3.lanternOn(), String(S3.lanternOff)); S3.terminal.dispose(); }
// ---- janelas abertas não disparam o T ----
clear(); G.items.lanterna = 1; G.inventory.open = true; T(); ok('com a mochila aberta o T não apaga a luz', G.lanternOn() === true); G.inventory.open = false;
// ---- escuridão de verdade: lanterna apagada na caverna ----
{ const lit = G.lightSources(0, 0, 640, 360).length; G.lanternOff = false; const a = G.lightSources(G.player.x - 300, G.player.y - 200, 640, 360).filter(f => f.core).length; G.lanternOff = true; const b = G.lightSources(G.player.x - 300, G.player.y - 200, 640, 360).filter(f => f.core).length;
  ok('a fonte de luz do jogador some do desenho quando ele apaga (lanterna acesa 1, apagada 0)', a === 1 && b === 0, `${a} ${b}`); }
const f = R.filter(r => !r[0]); for (const [c, n, e] of R) console.log(`${c ? 'OK  ' : 'FALHA'} | ${n}${c ? '' : ' | ' + e}`);
console.log(`\n${R.length - f.length} de ${R.length} verificações passaram.`); process.exit(f.length ? 1 : 0);
