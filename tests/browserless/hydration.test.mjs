// 0.1.6 — Hidratação e veneno.   node tests/browserless/hydration.test.mjs
const { step, tap, G } = await import('./harness.mjs');
import { Session } from '../../js/game/session.js';
import { Vitals, VITALS } from '../../js/systems/vitals.js';
import { RECIPES, ITEMS } from '../../js/data/items.js';
import { WATER_KIND as WK, TERRAIN as TR } from '../../js/world/constants.js';
import { drawVitals } from '../../js/ui/hud.js';
const R = []; const ok = (n, c, e = '') => R.push([c, n, e]);
const P = G.player, V = G.vitals, W = G.world;
const fresh = (o = {}) => new Session({ world: G.world, assets: G.assets, renderer: G.renderer, input: G.input, onCopy: async () => {}, ...o });
const clear = () => { for (const k of Object.keys(G.items)) delete G.items[k]; G.ensureDur(); };
step(3); G.terminal.run('clima aberto'); G.terminal.run('manha');

// ================= regra pura (Vitals) =================
{
  const run = (v, mins, act = {}, env = null, dt = 0) => { for (let m = 0; m < mins; m++) v.update(1, dt, act, env); return v; };
  let v = run(new Vitals({}, {}), 2160, { moving: false });
  ok('hidratação: cheia -> zero em 1,5 dia (2160 min) parado', v.water < 1, v.water.toFixed(1));
  const a = run(new Vitals({}, {}), 600), b = run(new Vitals({}, {}), 600, {}, { dry: true }), c = run(new Vitals({}, {}), 600, {}, { rain: true }), d = run(new Vitals({}, {}), 600, {}, { heat: true });
  ok('perde mais na Seca e no calor, menos na chuva', b.water < a.water && d.water < a.water && c.water > a.water, `${a.water.toFixed(1)} seca ${b.water.toFixed(1)} calor ${d.water.toFixed(1)} chuva ${c.water.toFixed(1)}`);
  const e0 = new Vitals({}, {}), e1 = new Vitals({}, {}); for (let i = 0; i < 60; i++) { e0.update(0, 1, { moving: false }); e1.update(0, 1, { running: true, moving: true }); }
  ok('correr 60 s gasta hidratação (+3,6 pontos)', e0.water - e1.water > 3 && e0.water - e1.water < 4.2, (e0.water - e1.water).toFixed(2));
  const s1 = new Vitals({}, { energy: 0, water: 100 }), s2 = new Vitals({}, { energy: 0, water: 10 }); for (let i = 0; i < 5; i++) { s1.update(0, 1, { moving: false }); s2.update(0, 1, { moving: false }); }
  ok('com sede (< 20%) a energia recupera pela metade', Math.abs(s2.energy * 2 - s1.energy) < 0.5, `${s1.energy} x ${s2.energy}`);
  const z = new Vitals({}, { water: 0 }); run(z, 100); ok('hidratação zero: perde vida (~0,185/min) e a causa é "sede"', z.hp < 85 && z.cause === 'sede', z.hp.toFixed(1));
  const rg = new Vitals({}, { hp: 50, water: 30 }), rg2 = new Vitals({}, { hp: 50, water: 90 }); run(rg, 60); run(rg2, 60);
  ok('com água abaixo de 40% a vida não regenera', rg.hp <= 50 && rg2.hp > 50, `${rg.hp} x ${rg2.hp}`);
  ok('beber água doce +25; do mar −12; nunca passa de 100 nem de 0', (() => { const q = new Vitals({}, { water: 50 }); const x = q.drink('fresh'); const y = q.drink('sea'); const q2 = new Vitals({}, { water: 95 }); q2.drink('fresh'); const q3 = new Vitals({}, { water: 5 }); q3.drink('sea'); return x === 25 && y === -12 && q2.water === 100 && q3.water === 0; })());
  // veneno
  const cureTime = (act, hunger, poultice = 0) => { const q = new Vitals({}, { hunger }); q.poisonBy(60); q.poultice = poultice; let m = 0; while (q.poison > 0 && m < 5000) { q.update(1, 0, act); m++; } return { m, hp: q.hp, dead: q.dead }; };
  const walk = cureTime({ moving: true }, 30), rest = cureTime({ moving: false }, 90), restPoult = cureTime({ moving: false }, 90, 240), walkFed = cureTime({ moving: true }, 90);
  ok(`veneno 60 passa só com o tempo (andando, sem comer: ~${Math.round(walk.m / 60)} h)`, walk.m > 500 && walk.m < 800 && !walk.dead, `${walk.m} min, vida ${walk.hp.toFixed(0)}`);
  ok('descanso + comida cura bem mais depressa que andar sem comer', rest.m < walk.m / 2.5 && walkFed.m < walk.m, `${rest.m} x ${walkFed.m} x ${walk.m}`);
  ok('a cataplasma dobra a velocidade (4 h)', restPoult.m < rest.m * 0.75, `${restPoult.m} x ${rest.m}`);
  ok('picada de 60 com descanso e comida: sobrevive com folga', !rest.dead && rest.hp > 70, rest.hp.toFixed(1));
  const ef = new Vitals({}, { hunger: 90 }); ef.poisonBy(60); for (let i = 0; i < 40; i++) ef.strike();
  ok('golpear 40 vezes envenenado leva o veneno ao teto (150)', ef.poison >= 149, ef.poison.toFixed(1));
  let m = 0; while (!ef.dead && ef.poison > 0 && m < 3000) { ef.update(1, 0, { moving: false }); m++; }
  ok('e mesmo parando de se esforçar, não dá mais para se curar a tempo: morre (causa "veneno")', ef.dead && ef.cause === 'veneno', `vida ${ef.hp.toFixed(1)} em ${m} min`);
  const wk = new Vitals({}, { hunger: 90 }); wk.poisonBy(60); let walked = 0; while (wk.poison > 0 && walked < 3000) { wk.update(1, 0, { moving: true }); walked++; }
  ok('andando (sem esforço) o veneno de 60 não mata um personagem alimentado', !wk.dead && wk.hp > 45, wk.hp.toFixed(1));
  const np = new Vitals({}, { hp: 50, hunger: 100, energy: 100, water: 100 }); run(np, 300); ok('veneno impede a regeneração de vida', (() => { const q = new Vitals({}, { hp: 50 }); q.poisonBy(20); run(q, 30); return q.hp < 50; })() && np.hp > 50);
  const sl = new Vitals({}, { hp: 5, hunger: 90, water: 60 }); sl.poisonBy(100); sl.rest(600, true);
  ok('dormir (rest): cura, gasta metade da água e não mata (vida no mínimo 1)', sl.hp >= 1 && sl.poison < 100 && sl.water < 60 && sl.water > 40, `${sl.hp.toFixed(1)} ${sl.poison.toFixed(1)} ${sl.water.toFixed(1)}`);
  const sv = new Vitals({}, { water: 33.3, poison: 41.2, poultice: 100 }); const j = JSON.parse(JSON.stringify(sv.toJSON())); const sv2 = new Vitals({}, j);
  ok('save: água, veneno e cataplasma voltam iguais; saves antigos começam hidratados e limpos', sv2.water === 33.3 && sv2.poison === 41.2 && sv2.poultice === 100 && new Vitals({}, { hp: 80 }).water === 100 && new Vitals({}, { hp: 80 }).poison === 0);
  const rs = new Vitals({}, { water: 0, poison: 80 }); rs.respawn(); ok('desmaiar: acorda com 50% de água e sem veneno', rs.water === 50 && rs.poison === 0);
}

// ================= no jogo =================
const find = (kind) => { for (let i = 0; i < W.W * W.H; i += 3) { const tx = i % W.W, ty = (i / W.W) | 0; if (W.terrain[i] === TR.WATER && W.waterKind[i] === kind && ty < W.H - 2) { const x = tx * 32 + 16, y = (ty + 1) * 32 + 20; if (W.terrain[(ty + 1) * W.W + tx] !== TR.WATER && G.footFreeOnLand(x, y)) return [x, y]; } } return null; };
const goto = (s) => { P.x = s[0]; P.y = s[1]; P.facing = 'up'; step(4); };
clear(); V.set('water', 40);
const lake = find(WK.LAKE) || find(WK.RIVER), sea = find(WK.SEA);
ok('achou beira de lago/rio e de mar para testar', !!lake && !!sea);
goto(lake);
{ const t = G.interaction.target; ok('de frente para água doce com sede: "Beber água"', t && t.pseudo === 'water' && t.label === 'Beber água', t && t.label); }
tap('KeyE'); step(2); ok('E bebe: +25 de hidratação e aviso', Math.abs(V.water - 65) < 1.2 && /bebeu/.test(G.state.toast.text), `${V.water.toFixed(1)} ${G.state.toast.text}`);
V.set('water', 100); step(3); ok('hidratado: a água não vira alvo (sem poluir o E)', !(G.interaction.target && G.interaction.target.pseudo === 'water'), G.interaction.target && G.interaction.target.label);
V.set('water', 50); G.items.cabaca = 1; G.items.vara = 1; G.items.anzol_osso = 1; G.items.minhoca = 1; G.ensureDur(); step(4);
{ const t = G.interaction.target; ok('com cabaça e vara: alvo "Água…" com 3 opções (beber, encher, pescar)', t && t.pseudo === 'water' && t.opts.length === 3 && t.label === 'Água…', t && JSON.stringify(t.opts && t.opts.map(o => o.label))); }
tap('KeyE'); step(2); ok('E abre o menu pequeno da água', G.menu.open && G.menu.opts.length === 3, G.menu.open + '');
tap('Digit2'); step(2); ok('2: encheu a cabaça (a cabaça vazia some, a cheia entra)', G.items.cabaca_cheia === 1 && !G.items.cabaca);
{ const it = ITEMS.cabaca_cheia; ok('cabaça com água: item de beber (+40) e continua servindo para regar', it.use === 'drink' && it.drink === 40 && /Rega/i.test(it.text)); }
V.set('water', 30); G.items.vara && delete G.items.vara; { const r = G.useDrinkItem('cabaca_cheia'); ok('beber da cabaça: +40 e a cabaça volta vazia', r && Math.abs(V.water - 70) < 0.5 && G.items.cabaca === 1 && !G.items.cabaca_cheia, `${V.water}`); }
V.set('water', 100); ok('cabaça: com a hidratação cheia não bebe (não desperdiça)', (G.items.cabaca_cheia = 1, G.useDrinkItem('cabaca_cheia') === false) && G.items.cabaca_cheia === 1); delete G.items.cabaca_cheia;
clear(); V.set('water', 80); goto(sea);
{ const t = G.interaction.target; ok('de frente para o MAR: "Beber água do mar" (existe, mas piora)', t && t.pseudo === 'water' && t.label === 'Beber água do mar', t && t.label); }
step(40); tap('KeyE'); step(2); ok('beber do mar: −12 de hidratação e aviso de água salgada', Math.abs(V.water - 68) < 1.2 && /salgada/.test(G.state.toast.text), `${V.water.toFixed(1)} ${G.state.toast.text}`);
// cheia: a margem alagada é água de rio
{ clear(); const ring = [...G.ringSet].find(i => { const tx = i % W.W, ty = (i / W.W) | 0; return W.terrain[i] !== TR.WATER && W.terrain[(ty + 1) * W.W + tx] !== TR.WATER && G.footFreeOnLand(tx * 32 + 16, (ty + 1) * 32 + 20); });
  if (ring === undefined) ok('cheia: há margem alagada para testar', false); else {
    const tx = ring % W.W, ty = (ring / W.W) | 0; const rs0 = G.riverStep; G.riverStep = () => {}; G.river.flooded = true; V.set('water', 40); goto([tx * 32 + 16, (ty + 1) * 32 + 20]);
    const wa = G.waterAhead(); ok('cheia: a margem alagada conta como água doce', G.floodedAt(ring) && wa && wa.kind === 'fresh', JSON.stringify(wa));
    ok('cheia: "Beber água"', G.interaction.target && G.interaction.target.pseudo === 'water' && G.interaction.target.label === 'Beber água', G.interaction.target && G.interaction.target.label);
    G.river.flooded = false; G.riverStep = rs0; } }
// talha
{ V.set('water', 20); V.set('energy', 50); const h = { type: 'talha' }; G.homeAct({ home: h }, { op: 'drink' }); ok('talha: +40 de hidratação e +5 de energia', Math.abs(V.water - 60) < 0.5 && V.energy >= 54.5, `${V.water} ${V.energy}`); }
// frutas dão um pouco de água
ok('frutas dão um pouco de água (pitanga 5, siriguela 6, banana 8)', ITEMS.pitanga.food.water === 5 && ITEMS.siriguela.food.water === 6 && ITEMS.banana.food.water === 8);
{ clear(); V.set('water', 50); V.set('hunger', 50); G.items.siriguela = 1; G.inventory.open = true; G.inventory.tab = 'items'; G.inventory.cat = 0; G.inventory.sel = 0; G.eatSelected(); G.inventory.open = false; ok('comer fruta hidrata', V.water > 55, V.water.toFixed(1)); }
// cataplasma
{ const r = RECIPES.find(x => x.item === 'cataplasma'); ok('cataplasma: receita de 2 ervas + 1 argila, no grupo Consumíveis (remédio)', r && r.needs.erva === 2 && r.needs.argila === 1 && ITEMS.cataplasma.use === 'cure');
  clear(); G.items.cataplasma = 2; V.poison = 0; ok('cataplasma sem veneno: recusa e não gasta', G.useCureItem('cataplasma') === false && G.items.cataplasma === 2);
  V.poisonBy(60); ok('cataplasma com veneno: aplica por 240 min e gasta 1', G.useCureItem('cataplasma') === true && V.poultice === 240 && G.items.cataplasma === 1);
  ok('cataplasma já ativa: não aplica de novo', G.useCureItem('cataplasma') === false && G.items.cataplasma === 1);
  V.poison = 0; V.poultice = 0; }
// picada: avisos e HUD
{ G.envenenar(55); ok('envenenar: soma a dose, avisa e liga a flag', V.poison === 55 && /picado/.test(G.state.toast.text) && V.poisoned);
  step(2); ok('aviso de veneno consumido (flag volta a falso)', V.poisoned === false);
  const ctx = G.renderer.ctx; ctx.save(); const keys = drawVitals(ctx, V, 4, 4, 0, null, null); ctx.restore();
  ok('HUD: linhas vida, fome, energia, resistência, água, temperatura e (envenenado) veneno', JSON.stringify(keys) === JSON.stringify(['hp', 'hunger', 'energy', 'res', 'water', 'temperature', 'poison']), JSON.stringify(keys));
  V.poison = 0; const k2 = (ctx.save(), drawVitals(ctx, V, 4, 4, 0, null, null)); ctx.restore(); ok('HUD: curado, a linha do veneno some', JSON.stringify(k2) === JSON.stringify(['hp', 'hunger', 'energy', 'res', 'water', 'temperature'])); }
// sede: avisos
{ V.set('water', 15); G._warnW = false; step(2); ok('aviso de sede abaixo de 20%', /sede/.test(G.state.toast.text), G.state.toast.text); V.set('water', 80); }
// terminal
{ G.terminal.run('hidratacao 33'); G.terminal.run('veneno 60'); const st = G.terminal.run('status'); ok('terminal: hidratacao, veneno e status mostram a água e o veneno', Math.abs(V.water - 33) < 0.01 && V.poison === 60 && /água 33/.test(st) && /veneno 60/.test(st), st);
  G.terminal.run('curar'); ok('terminal curar: enche a água e tira o veneno', V.water === 100 && V.poison === 0); }
// save
{ V.set('water', 44); V.poisonBy(33); const d = JSON.parse(JSON.stringify(G.serialize())); const S2 = fresh({ save: d }); ok('save da partida: água e veneno voltam', Math.abs(S2.vitals.water - 44) < 0.2 && Math.abs(S2.vitals.poison - 33) < 0.2, `${S2.vitals.water} ${S2.vitals.poison}`); S2.terminal.dispose(); V.poison = 0; V.set('water', 100); }
// dormir
{ const h = { x: P.x, y: P.y, type: 'cama' }; V.set('water', 80); V.poisonBy(40); V.set('hunger', 90); const w0 = V.water; G.terminal.run('noite'); G.startSleep(h); for (let i = 0; i < 400 && G.sleeping; i++) step(1);
  ok('dormir hidrata menos: água cai ~14 e o veneno diminui bastante', V.water < w0 - 8 && V.water > w0 - 25 && V.poison < 20, `${w0}->${V.water.toFixed(1)} veneno ${V.poison.toFixed(1)}`); G.terminal.run('manha'); V.poison = 0; V.set('water', 100); }
// morrer de sede
{ clear(); V.set('water', 0); V.set('hp', 0.4); let msg = ''; const old = G.dialog.show.bind(G.dialog); G.dialog.show = (t, m) => { msg = m; old(t, m); };
  for (let i = 0; i < 600 && !msg; i++) step(1); G.dialog.show = old; G.dialog.close && G.dialog.close(); step(2);
  ok('morrer de sede: mensagem fala da sede e acorda com 50% de água', /sede/i.test(msg) && Math.abs(V.water - 50) < 0.1 && V.poison === 0, msg + ' ' + V.water); }
const f = R.filter(r => !r[0]); for (const [c, n, e] of R) console.log(`${c ? 'OK  ' : 'FALHA'} | ${n}${c ? '' : ' | ' + e}`);
console.log(`\n${R.length - f.length} de ${R.length} verificações passaram.`); process.exit(f.length ? 1 : 0);
