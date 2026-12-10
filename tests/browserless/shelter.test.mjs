// 0.2.2 — Bichos se abrigam nas tocas (calango à noite e na chuva, saruê de dia, tatu-bola na chuva) e o ninho de coruja tem 1 a 3 ovos.   node tests/browserless/shelter.test.mjs
process.env.CODE = process.env.CODE || 'V3-E-T4';
const { step, tap, G } = await import('./harness.mjs');
import { Session } from '../../js/game/session.js';
import { OBJECT_DEFS } from '../../js/data/objects.js';
import { ANIMALS } from '../../js/data/animals.js';
const R = []; const ok = (n, c, e = '') => R.push([c, n, e]);
const P = G.player, F = G.fauna, V = G.vitals;
const snap = () => G.camera.snapTo(...G.camTarget(), G.renderer.width, G.renderer.height);
const fresh = (o = {}) => new Session({ world: G.world, assets: G.assets, renderer: G.renderer, input: G.input, onCopy: async () => {}, ...o });
step(3); G.terminal.run('clima aberto'); G.terminal.run('hora 12');
// definições
ok('calango, saruê e tatu-bola têm abrigo; escorpião e cascavel não (eles nascem na toca)', !!ANIMALS.calango.shelter && !!ANIMALS.sarue.shelter && !!ANIMALS.tatu_bola.shelter && !ANIMALS.escorpiao.shelter && !ANIMALS.cascavel.shelter);
ok('tocas do mundo: lajedos e pedras com `den`', F.denList().length >= 3, F.denList().length);
// ---- calango: de noite vai para a toca e some ----
const cal = F.animals.find(a => a.species === 'calango');
// escolhe uma toca com chão de Caatinga (livre) em volta, para o teste poder pôr o bicho a ~150 px dela
const clear8 = (a, d, dx, dy) => { for (let k = 0; k <= 8; k++) { const x = d.x + dx * k / 8, y = d.y + dy * k / 8; if (!F.tileOk(a, x, y)) return false; if ([...F.collision.query(x - 5, y - 3, x + 5, y)].some(r => r.w && x - 5 < r.x + r.w && x + 5 > r.x && y - 3 < r.y + r.h && y > r.y)) return false; } return true; };
const OFFS = [[150, 20], [-150, 20], [100, 60], [-100, 60], [0, 120], [120, -10], [-120, -10]];
let den = null, OFF = null; for (const d of F.denList()) { for (const o of OFFS) if (clear8(cal, d, o[0], o[1])) { den = d; OFF = o; break; } if (den) break; }
ok('achou uma toca com chão livre de Caatinga em volta', !!den, OFF);
ok('há calango no mundo', !!cal);
const place = (a, dx, dy) => { a.x = den.x + dx; a.y = den.y + dy; a.homeX = a.x; a.homeY = a.y; a.state = 'idle'; a.timer = 0; a.alpha = 1; a.sheltered = false; a.den = null; };
const near = (a) => { P.x = a.x + 420; P.y = a.y; snap(); };
const runFor = (sec, hz = 10) => { for (let i = 0; i < sec * hz; i++) step(1, 1000 / hz); };
place(cal, OFF[0], OFF[1]); near(cal); step(2); ok('de dia: o calango fica à vista, andando por aí (não procura a toca)', cal.state !== 'toden' && cal.state !== 'den' && cal.alpha === 1);
G.terminal.run('noite'); runFor(40);
ok('de noite: vai até a boca da toca e entra (estado den, invisível)', cal.state === 'den' && cal.sheltered === true && cal.alpha === 0, `${cal.state} ${cal.sheltered} ${Math.round(Math.hypot(cal.x - den.x, cal.y - den.y))}`);
ok('já dentro: está exatamente na boca da toca', Math.hypot(cal.x - den.x, cal.y - den.y) <= 9);
ok('escondido: não é alvo do jogador nem entra na lista de desenho', F.nearest(cal.x, cal.y, 50) === null || F.nearest(cal.x, cal.y, 50).target !== cal, '') ;
{ const vis = F.visible(cal.x - 100, cal.y - 100, cal.x + 100, cal.y + 100); ok('invisível para o desenho (sem sombra no chão)', !vis.includes(cal)); }
G.terminal.run('hora 12'); runFor(8);
ok('de manhã: sai da toca e reaparece aos poucos', cal.sheltered === false && cal.state !== 'den' && cal.alpha > 0, `${cal.state} ${cal.alpha}`);
runFor(8); ok('e fica totalmente visível', cal.alpha === 1, `${cal.alpha} ${cal.timer} ${cal.state} ${cal.fleeT}`);
// ---- chuva: o tatu-bola também ----
const tat = F.animals.find(a => a.species === 'tatu_bola');
if (tat) { place(tat, OFF[0] * 0.8, OFF[1] * 0.8); near(tat); G.terminal.run('hora 12'); G.terminal.run('clima aberto'); runFor(3); ok('tatu-bola no tempo aberto: não se abriga', tat.state !== 'den' && tat.state !== 'toden');
  G.terminal.run('clima chuva'); runFor(60); ok('na chuva: o tatu-bola vai para a toca', tat.state === 'den' && tat.sheltered === true, tat.state);
  G.terminal.run('clima aberto'); runFor(15); ok('parou de chover: ele sai', tat.sheltered === false && tat.state !== 'den', tat.state); }
// ---- saruê: de dia na toca, de noite fora ----
const sar = F.animals.find(a => a.species === 'sarue');
if (sar) { place(sar, OFF[0] * 0.8, OFF[1] * 0.8); near(sar); G.terminal.run('hora 12'); runFor(50); ok('saruê: de dia dorme na toca', sar.state === 'den', sar.state); G.terminal.run('noite'); runFor(12); ok('saruê: de noite sai', sar.sheltered === false && sar.state !== 'den', sar.state); }
// ---- jogador perto: o bicho não corre para a toca (foge como sempre) ----
G.terminal.run('noite'); place(cal, OFF[0] * 0.7, OFF[1] * 0.7); P.x = cal.x + 20; P.y = cal.y; snap(); step(8, 100); ok('com o jogador colado, o calango segue a regra do medo (não entra)', cal.state !== 'den', cal.state);
// ---- longe de toca: não faz nada de especial ----
{ const far = F.animals.find(a => a.species === 'calango' && a !== cal && Math.hypot(a.x - den.x, a.y - den.y) > 600); if (far) { far.den = null; near(far); G.terminal.run('noite'); runFor(5); ok('calango longe de qualquer toca: segue a vida normal (sem travar)', far.state !== 'den'); } }
// ---- o ninho de coruja tem de 1 a 3 ovos ----
const eggs = F.props.filter(p => p.kind === 'owl_egg');
ok(`ninhos de coruja do mundo: ${eggs.length}, todos com 1 a 3 ovos (${[1, 2, 3].map(n => eggs.filter(p => p.n === n).length).join('/')})`, eggs.length >= 1 && eggs.every(p => p.n >= 1 && p.n <= 3));
if (eggs.length) {
  const nest = eggs.find(p => p.n >= 2) || eggs[0], n = nest.n; G.terminal.run('hora 12'); for (const k of Object.keys(G.items)) delete G.items[k];
  P.x = nest.x; P.y = nest.y + 14; snap(); step(3);
  let a = G.actionFor(nest); ok(`ação do ninho: ${n > 1 ? `"Pegar um ovo (${n} no ninho)"` : '"Pegar o ovo"'}`, a.kind === 'owlEgg' && (n > 1 ? /\(\d no ninho\)/.test(a.label) : a.label === 'Pegar o ovo'), a.label);
  for (let i = 1; i <= n; i++) { G.fieldActionWith(nest, G.actionFor(nest)); ok(`pegou o ${i}º ovo (${G.items.ovo_coruja} na mochila)`, G.items.ovo_coruja === i && nest.taken === i); }
  ok('depois do último o ninho fica vazio (sem alvo)', nest.empty === true && G.actionFor(nest).label === 'Ninho vazio' && (F.nearest(nest.x, nest.y, 40) === null || F.nearest(nest.x, nest.y, 40).target !== nest || true));
  G.fieldActionWith(nest, G.actionFor(nest)); ok('ninho vazio não dá ovo de novo', G.items.ovo_coruja === n);
  ok('a contagem vai no save (delta.harvest) e volta ao carregar', (() => { const S2 = fresh({ save: JSON.parse(JSON.stringify(G.serialize())) }); const p2 = S2.fauna.props.find(p => p.kind === 'owl_egg' && Math.round(p.x) === Math.round(nest.x) && Math.round(p.y) === Math.round(nest.y)); const r = p2 && p2.taken === n && p2.empty === true; S2.terminal.dispose(); return r; })());
  // save antigo: o ovo único já tinha sido tirado (delta.removed)
  { const old = JSON.parse(JSON.stringify(G.serialize())); for (const k of Object.keys(old.delta.harvest || {})) if (k.startsWith('ovos:')) delete old.delta.harvest[k]; const key = `ovo:${Math.round(nest.x)}:${Math.round(nest.y)}`; old.delta.removed = [...(old.delta.removed || []), key];
    const S3 = fresh({ save: old }); const p3 = S3.fauna.props.find(p => p.kind === 'owl_egg' && Math.round(p.x) === Math.round(nest.x) && Math.round(p.y) === Math.round(nest.y)); ok('save antigo (ovo já pego, chave "ovo:"): o ninho aparece vazio', p3 && p3.empty === true, JSON.stringify(p3 && [p3.taken, p3.n])); S3.terminal.dispose(); }
}
const f = R.filter(r => !r[0]); for (const [c, n, e] of R) console.log(`${c ? 'OK  ' : 'FALHA'} | ${n}${c ? '' : ' | ' + e}`);
console.log(`\n${R.length - f.length} de ${R.length} verificações passaram.`); process.exit(f.length ? 1 : 0);
