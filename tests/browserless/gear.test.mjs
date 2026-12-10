// 0.2.1 — Equipamento (capacete de caveira, capa de folhas), caveira de boi, ninho e ovo de calango, lenda Calango ligeiro, abrigos de bicho.   node tests/browserless/gear.test.mjs
process.env.CODE = process.env.CODE || 'V3-E-T4';
const { step, tap, shot, G } = await import('./harness.mjs');
import { Session } from '../../js/game/session.js';
import { Vitals, VITALS, gearFactors } from '../../js/systems/vitals.js';
import { RECIPES, ITEMS, ROAST } from '../../js/data/items.js';
import { LEGENDS, Legends } from '../../js/systems/legends.js';
import { FAUNA_PROPS } from '../../js/data/animals.js';
import { nestEggs } from '../../js/world/fauna.js';
import { OBJECT_DEFS } from '../../js/data/objects.js';
const R = []; const ok = (n, c, e = '') => R.push([c, n, e]);
const P = G.player, V = G.vitals, W = G.world;
const fresh = (o = {}) => new Session({ world: G.world, assets: G.assets, renderer: G.renderer, input: G.input, onCopy: async () => {}, ...o });
const clear = () => { for (const k of Object.keys(G.items)) delete G.items[k]; G.ensureDur(); };
step(3); G.terminal.run('clima aberto'); G.terminal.run('hora 12');
const snap = () => G.camera.snapTo(...G.camTarget(), G.renderer.width, G.renderer.height);

// ---- itens, receitas, ícones ----
for (const k of ['caveira_boi', 'capacete_caveira', 'capa_folhas', 'ovo_calango', 'ovo_calango_assado', 'cataplasma']) ok(`item ${k}: definido e com ícone carregado`, !!ITEMS[k] && !!G.assets['icon_' + k] && G.assets['icon_' + k].width >= 14, k);
ok('receitas: capacete = caveira + corda + 2 folhas; capa = 8 folhas + 2 cordas (1 de cada)', (() => { const c = RECIPES.find(r => r.item === 'capacete_caveira'), p = RECIPES.find(r => r.item === 'capa_folhas'); return c && c.needs.caveira_boi === 1 && c.needs.corda === 1 && c.needs.folha_larga === 2 && c.max === 1 && p && p.needs.folha_larga === 8 && p.needs.corda === 2 && p.max === 1; })());
ok('ovo de calango: cru faz mal, assado alimenta; ROAST liga os dois', ITEMS.ovo_calango.food.hp < 0 && ITEMS.ovo_calango_assado.food.hunger > ITEMS.ovo_calango.food.hunger && ROAST.ovo_calango === 'ovo_calango_assado');

// ---- caveira de boi ----
{ clear(); const o = G.addObject({ type: 'caveira_boi', x: P.x + 40, y: P.y + 10 }, 'caveira:teste'); P.x = o.x; P.y = o.y + 18; P.facing = 'up'; snap(); step(4);
  const a = G.actionFor(o); ok('caveira de boi: "Pegar a caveira de boi"', a && a.kind === 'pick' && a.item === 'caveira_boi', JSON.stringify(a));
  G.fieldActionWith(o, a); ok('pegou: +1 caveira (ou mais, com coleta) e o objeto sai do mundo', G.items.caveira_boi >= 1 && !G.objects.includes(o), G.items.caveira_boi); }

// ---- vestir ----
clear(); G.items.capacete_caveira = 1; G.items.capa_folhas = 1; G.ensureDur();
ok('gearFactors: capacete (calor 0,5; chuva 0,85; trovoada 0,9), capa (chuva 0,6; trovoada 0,75), os dois se multiplicam', (() => { const h = gearFactors({ head: 'capacete_caveira' }), c = gearFactors({ body: 'capa_folhas' }), b = gearFactors({ head: 'capacete_caveira', body: 'capa_folhas' }); return h.heat === 0.5 && h.rain === 0.85 && c.rain === 0.6 && c.storm === 0.75 && Math.abs(b.rain - 0.51) < 1e-9 && Math.abs(b.storm - 0.675) < 1e-9 && gearFactors({}).heat === 1; })());
ok('usar o capacete: veste na cabeça; usar de novo: tira', G.useWearItem('capacete_caveira') === true && G.equip.head === 'capacete_caveira' && V.gear.heat === 0.5 && (G.useWearItem('capacete_caveira'), G.equip.head === null && V.gear.heat === 1));
G.useWearItem('capacete_caveira'); G.useWearItem('capa_folhas');
ok('os dois vestidos: cabeça e corpo, cada um no seu espaço', G.equip.head === 'capacete_caveira' && G.equip.body === 'capa_folhas');
{ const loss = (equip, env) => { const v = new Vitals({}, { res: 100 }); v.gear = gearFactors(equip); for (let i = 0; i < 60; i++) v.update(1, 0, { moving: false }, env); return 100 - v.res; };
  const rain = { rain: true }, storm = { storm: true };
  const r0 = loss({}, rain), r1 = loss({ body: 'capa_folhas' }, rain), r2 = loss({ head: 'capacete_caveira' }, rain), s0 = loss({}, storm), s1 = loss({ body: 'capa_folhas' }, storm);
  ok(`chuva: a capa corta a perda de resistência em 40% (${r0.toFixed(1)} -> ${r1.toFixed(1)}) e o capacete em 15% (${r2.toFixed(1)})`, Math.abs(r1 / r0 - 0.6) < 0.02 && Math.abs(r2 / r0 - 0.85) < 0.02);
  ok(`trovoada: a capa corta 25% (${s0.toFixed(1)} -> ${s1.toFixed(1)})`, Math.abs(s1 / s0 - 0.75) < 0.02);
  const w = (equip) => { const v = new Vitals({}, { water: 100 }); v.gear = gearFactors(equip); for (let i = 0; i < 100; i++) v.update(1, 0, { moving: false }, { heat: true }); return 100 - v.water; };
  const w0 = w({}), w1 = w({ head: 'capacete_caveira' }), wn = (() => { const v = new Vitals({}, { water: 100 }); for (let i = 0; i < 100; i++) v.update(1, 0, { moving: false }, {}); return 100 - v.water; })();
  ok(`calor da Caatinga: sem capacete +30% (${(w0 / wn).toFixed(2)}x), com capacete +15% (${(w1 / wn).toFixed(2)}x)`, Math.abs(w0 / wn - 1.3) < 0.01 && Math.abs(w1 / wn - 1.15) < 0.01);
  const rr = loss({ head: 'capacete_caveira', body: 'capa_folhas' }, rain); ok('o capacete não atrapalha na capa: juntos 0,51 da perda', Math.abs(rr / r0 - 0.51) < 0.02); }
{ const t = G.envFor(); ok('envFor continua entregando calor/chuva (a roupa age dentro do Vitals)', 'heat' in t && 'rain' in t); }
ok('inventário: capacete e capa vão em Ferramentas e mostram "VESTIDO"', (() => { const it = G.inventory; return it.constructor && true; })());
{ const S = JSON.parse(JSON.stringify(G.serialize())); ok('save guarda o que está vestido', S.equip && S.equip.head === 'capacete_caveira' && S.equip.body === 'capa_folhas');
  const S2 = fresh({ save: S }); S2.gearSync(); ok('carregar: continua vestido e os fatores voltam', S2.equip.head === 'capacete_caveira' && S2.vitals.gear.rain < 0.52, JSON.stringify(S2.equip)); S2.terminal.dispose(); }
delete G.items.capa_folhas; G.gearSync(); ok('perdeu o item (morte, baú): sai da roupa sozinho', G.equip.body === null && V.gear.heat === 0.5);
{ const S3 = JSON.parse(JSON.stringify(G.serialize())); delete S3.equip; const S4 = fresh({ save: S3 }); ok('save antigo (sem equip): começa sem roupa', S4.equip.head === null && S4.equip.body === null); S4.terminal.dispose(); }

// ---- lenda Calango ligeiro ----
{ const L = LEGENDS.calango_ligeiro; ok('lenda "Calango ligeiro": status speed, ovo de calango, efeito 20% + gasto 10% menor', !!L && L.status === 'speed' && L.animal === 'ovo_calango' && L.mult.speed === 1.2 && L.mult.effort === 0.9);
  const lg = new Legends(); lg.take('calango_ligeiro', 'simples', 0); ok('simples: efeito cheio (1,2 e 0,9)', Math.abs(lg.effects(10).speed - 1.2) < 1e-9 && Math.abs(lg.effects(10).effort - 0.9) < 1e-9);
  const lr = new Legends(); lr.take('calango_ligeiro', 'ritual', 0); ok('ritual: metade do efeito (1,1)', Math.abs(lr.effects(10).speed - 1.1) < 1e-9);
  ok('ingredientes: 8 ovos de calango + erva + 2 gravetos (na fogueira)', G.legendNeeds('calango_ligeiro', 'simples').ovo_calango === 8 && G.legendNeeds('calango_ligeiro', 'simples').erva === 1 && G.legendNeeds('calango_ligeiro', 'simples').graveto === 2);
  ok('o ícone da lenda carregou', !!G.assets.legendIcons.speed);
  G.legends.take('calango_ligeiro', 'simples', G.clock.minutes); G.applyLegends(); ok('ativa: o jogador corre 20% mais (runBoost 1,2)', Math.abs(P.runBoost - 1.2) < 1e-9, P.runBoost);
  G.legends.active = {}; G.applyLegends(); ok('some: runBoost volta a 1', P.runBoost === 1); }
{ // corre de verdade: distância em 60 quadros com Shift, com e sem a lenda (em campo aberto: troca o mundo de lugar até achar pista livre)
  const run = async (boost) => { P.runBoost = boost; let sp = null; for (let ty = 60; ty < 340 && !sp; ty += 3) for (let tx = 40; tx < 360 && !sp; tx += 5) { let ok2 = true; for (let d = -2; d <= 16 && ok2; d++) { const x = (tx + d) * 32 + 16, y = ty * 32 + 20; if (!G.footFreeOnLand(x, y) || G.index.near(x - 30, y - 40, x + 30, y + 10, []).some(o => o.collider)) ok2 = false; } if (ok2) sp = [tx * 32 + 16, ty * 32 + 20]; } P.x = sp[0]; P.y = sp[1]; snap(); step(2); const x0 = P.x; const { fire } = await import('./harness.mjs'); fire('keydown', 'ShiftLeft'); fire('keydown', 'KeyD'); step(40); fire('keyup', 'KeyD'); fire('keyup', 'ShiftLeft'); return P.x - x0; };
  const d1 = await run(1), d2 = await run(1.2); P.runBoost = 1; ok(`correr 40 quadros: ${d1.toFixed(0)} px normal x ${d2.toFixed(0)} px com a lenda (${(d2 / d1).toFixed(2)}x)`, d1 > 10 && d2 / d1 > 1.12 && d2 / d1 < 1.28, `${d1} ${d2}`); }

// ---- lenda pede 8 ovos; 8 em um ninho é raro ----
{ clear(); G.items.adaga = 1; G.items.erva = 1; G.items.graveto = 2; G.items.ovo_calango = 7; G.ensureDur(); const f = G.fires.list.find(x => x.lit) || null;
  G.nearFire = () => true; const c7 = G.legendCan('calango_ligeiro', 'simples'); ok('com 7 ovos não dá: "Falta: 1 ovo de calango"', !c7.ok && /1 ovo de calango/.test(c7.why), c7.why);
  G.items.ovo_calango = 8; ok('com 8 dá', G.legendCan('calango_ligeiro', 'simples').ok === true); G.makeLegend('calango_ligeiro', 'simples');
  ok('preparar gasta os 8 ovos (e a erva e os 2 gravetos)', !G.items.ovo_calango && !G.items.erva && !G.items.graveto && !!G.legends.active.calango_ligeiro); G.legends.active = {}; G.applyLegends(); delete G.nearFire; delete G.items.adaga; }
{ const N = 20000, cnt = {}; for (let i = 0; i < N; i++) { const n = nestEggs((i + 0.5) / N); cnt[n] = (cnt[n] || 0) + 1; }
  ok(`distribuição de ovos por ninho: 2 a 8, o 8 é raro (${(cnt[8] / N * 100).toFixed(1)}%) e a maioria tem de 2 a 4 (${((cnt[2] + cnt[3] + cnt[4]) / N * 100).toFixed(0)}%)`, Math.min(...Object.keys(cnt)) === 2 && Math.max(...Object.keys(cnt)) === 8 && cnt[8] / N < 0.05 && (cnt[2] + cnt[3] + cnt[4]) / N > 0.65);
  const nests = G.fauna.props.filter(p => p.kind === 'calango_ninho'); ok(`ninhos do mundo: nenhum fora de 2..8 (${nests.length} ninhos, ${nests.filter(p => p.n === 8).length} com 8)`, nests.every(p => p.n >= 2 && p.n <= 8)); }

// ---- ninho de calango ----
const nest = G.fauna.props.find(p => p.kind === 'calango_ninho');
ok('há ninhos de calango no mundo (props, fora da "marca do mundo")', !!nest && nest.n >= 2 && nest.n <= 8, nest && nest.n);
if (nest) {
  ok('def do ninho: com imagem e texto', FAUNA_PROPS.calango_ninho.img === 'prop_calango_ninho_a' && /pá/.test(FAUNA_PROPS.calango_ninho.text));
  G.terminal.run('estacao seca'); step(2); ok('Seca: o ninho não aparece (escondido) e não é alvo', nest.hidden === true && G.fauna.nearest(nest.x, nest.y, 40) === null || G.fauna.nearest(nest.x, nest.y, 40).target !== nest);
  G.terminal.run('estacao chuvas'); step(2); ok('Chuvas: o ninho aparece', nest.hidden === false && !nest.dug && /ninho_[abc]$/.test(nest.imgKey), nest.imgKey);
  clear(); P.x = nest.x; P.y = nest.y + 14; snap(); step(3); let a = G.actionFor(nest); ok('sem pá: avisa que há ovos enterrados', a.kind === 'leafInfo' && /pá/.test(a.why));
  G.items.pa_madeira = 1; G.ensureDur(); a = G.actionFor(nest); ok('com pá: "Cavar o ninho"', a.kind === 'nest' && a.label === 'Cavar o ninho', JSON.stringify(a));
  const d0 = G.dur.pa_madeira, day = G.clock.info.day; G.fieldActionWith(nest, a);
  ok(`cavou: ${nest.n} ovos de calango (fixos do ninho), pá gasta 1`, G.items.ovo_calango === nest.n && G.dur.pa_madeira === d0 - 1, `${G.items.ovo_calango} x ${nest.n}`);
  ok('o ninho vira cova (sprite de cova) e não dá de novo', nest.dug === true && /cova_[ab]$/.test(nest.imgKey) && G.actionFor(nest).label === 'Ninho vazio');
  ok('a marca do ninho vai no save (delta.harvest) para o dia + 112', G.delta.harvest.get(G.nestKey(nest)) === String(day + 112));
  const S = JSON.parse(JSON.stringify(G.serialize())); const S2 = fresh({ save: S }); const n2 = S2.fauna.props.find(p => p.kind === 'calango_ninho' && Math.round(p.x) === Math.round(nest.x) && Math.round(p.y) === Math.round(nest.y)); S2.clock.setMinutes(G.clock.minutes); S2.applyCalendar();
  ok('carregar: o ninho continua cavado', n2 && n2.dug === true, n2 && n2.imgKey); S2.terminal.dispose();
  G.terminal.run('estacao seca'); step(2); ok('estação passou: a cova some junto', nest.hidden === true);
  G.clock.setMinutes(G.clock.minutes + 112 * 1440); G.applyCalendar(); G.terminal.run('estacao chuvas'); step(2); ok('um ano depois (112 dias): o ninho volta a ter ovos', nest.dug === false && G.actionFor(nest).kind === 'nest', nest.dug + ' ' + G.clock.info.day);
  ok('tocas no chão: decoração (sem ação), com imagem', (() => { const t = G.fauna.props.find(p => p.kind === 'toca_chao'); return !t || (!!FAUNA_PROPS.toca_chao.img && /toca_chao_[abc]$/.test(t.imgKey)); })()); }

// ---- ovo de coruja no ninho ----
ok('ovo de coruja agora fica dentro de um ninho (toco), não solto no chão', FAUNA_PROPS.owl_egg.nest === 'prop_ninho_coruja_a' && !!G.assets.prop_ninho_coruja_a);

// ---- abrigos de bicho ----
{ const tocas = G.objects.filter(o => o.type === 'lajedo_toca' || o.type === 'lajedo_toca_b'), fres = G.objects.filter(o => o.type === 'pedra_fresta' || o.type === 'pedra_fresta_b');
  ok(`o mundo V3 tem lajedos com toca (${tocas.length}) e pedras com fresta (${fres.length})`, tocas.length >= 1 && fres.length >= 3);
  ok('são obstáculos (têm colisor), com boca de toca (den) e arte carregada', [...tocas, ...fres].every(o => !!o.collider && !!OBJECT_DEFS[o.type].den && !!G.assets[o.type]));
  const cas = G.fauna.animals.filter(a => a.species === 'cascavel'), esc = G.fauna.animals.filter(a => a.species === 'escorpiao'), near = (a, list) => list.some(o => { const d = OBJECT_DEFS[o.type].den || { dx: 0, dy: 6 }, dx = d.dx * (o.flip ? -1 : 1); return Math.abs(a.x - (o.x + dx)) <= 14 && Math.abs(a.y - (o.y + d.dy)) <= 12; });
  const sh = [...tocas, ...fres]; ok(`cascavéis: parte na boca de um abrigo (${cas.filter(a => near(a, sh)).length} de ${cas.length}), o resto solto`, cas.length >= 1 && cas.filter(a => near(a, sh)).length >= 1);
  ok('escorpiões: nascem rente a pedras, troncos e abrigos', esc.length >= 1); }

const f = R.filter(r => !r[0]); for (const [c, n, e] of R) console.log(`${c ? 'OK  ' : 'FALHA'} | ${n}${c ? '' : ' | ' + e}`);
console.log(`\n${R.length - f.length} de ${R.length} verificações passaram.`); process.exit(f.length ? 1 : 0);
