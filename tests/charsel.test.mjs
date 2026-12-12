// Tela de escolha de personagem (2º passo do Novo jogo), com DOM simulado:   node tests/charsel.test.mjs
const R = []; const ok = (n, c, e = '') => R.push([c, n, e]);
// ---- DOM mínimo ----
const els = {}, winL = {};
const mk = (id) => { const l = {}; return els[id] = { id, tagName: 'DIV', hidden: true, innerHTML: '', textContent: '', style: {}, l, dataset: {},
  addEventListener: (t, f) => (l[t] ||= []).push(f), removeEventListener: (t, f) => { l[t] = (l[t] || []).filter(x => x !== f); }, focus() {}, blur() {} }; };
['charsel', 'cs-list', 'cs-fig', 'cs-sheet', 'cs-world', 'cs-start', 'cs-back'].forEach(mk);
globalThis.document = { getElementById: (id) => els[id] || null, activeElement: null };
globalThis.window = { innerHeight: 900, addEventListener: (t, f) => (winL[t] ||= []).push(f), removeEventListener: (t, f) => { winL[t] = (winL[t] || []).filter(x => x !== f); } };
let rafs = []; globalThis.requestAnimationFrame = (f) => { rafs.push(f); return rafs.length; }; globalThis.cancelAnimationFrame = () => { rafs = []; };
globalThis.performance = { now: () => 0 };
const { sheetFor, TRAIT_INFO, runCharSelect, hasCharSelect, previewFrame } = await import('../js/ui/charsel.js');
const { CHARACTERS, CHARACTER_ORDER } = await import('../js/data/characters.js');
const click = (el, target = el) => (el.l.click || []).slice().forEach(f => f({ target, preventDefault() {} }));
const key = (k) => (winL.keydown || []).slice().forEach(f => f({ key: k, preventDefault() {} }));

// ---- dados ----
ok('os 4 têm história, idade e origem', CHARACTER_ORDER.every(id => CHARACTERS[id].story && CHARACTERS[id].story.length > 120 && CHARACTERS[id].age && CHARACTERS[id].origin));
{ const s = sheetFor('explorer_m'), hp = s.traits.find(t => t.key === 'hardiness'), met = s.traits.find(t => t.key === 'metabolism');
  ok('ficha do Mateus: vida máx. 109 e resistência +18%', /Vida máx\. 109/.test(hp.effect) && /18% menos/.test(hp.effect), hp.effect);
  ok('ficha do Mateus: fome 8% mais rápida', /8% mais rápida/.test(met.effect), met.effect); }
ok('efeitos batem com as regras (vigor 62 = -6% de energia; média = normal)', /−6%/.test(TRAIT_INFO.vigor.effect(62)) && /normal/.test(TRAIT_INFO.vigor.effect(50)));

// ---- prévia: todos os personagens usam seus próprios quadros de caminhada ----
for (const id of CHARACTER_ORDER) {
  const c = CHARACTERS[id];
  for (const [dir, start] of [['down', 600], ['right', 2200], ['up', 4400], ['left', 6000]]) {
    const frames = c.walk[dir].map((_, i) => previewFrame(id, start + i * 125));
    ok(id + ': ciclo de caminhada ' + dir, frames.every((f, i) => {
      const w = c.walk[dir][i], expected = typeof w === 'number' ? { f: w } : w;
      return f.walking && f.dir === dir && f.row === c.rows[dir] && f.col === expected.f &&
        f.flip === !!expected.flip && f.dy === (expected.dy || 0);
    }));
  }
  ok(id + ': reinicia de frente e respeita movimento reduzido', [previewFrame(id, 8200), previewFrame(id, -100), previewFrame(id, 5000, true)]
    .every(f => f.dir === 'down' && !f.walking && f.col === c.idle && !f.flip && f.dy === 0));
}

// ---- fluxo ----
ok('hasCharSelect: existe a tela', hasCharSelect());
let res = runCharSelect('male', { seed: 'K7QM-3XZP', sizeLabel: 'Enorme 400×400', slot: 2 });
ok('abre mostrando o último escolhido (Cauã) e os dados do mundo', !els.charsel.hidden && /Cauã/.test(els['cs-sheet'].innerHTML) && /K7QM-3XZP/.test(els['cs-world'].textContent) && /espaço 2/.test(els['cs-world'].textContent));
ok('lista com os 4, Cauã marcado', (els['cs-list'].innerHTML.match(/data-char=/g) || []).length === 4 && /cs-item selected[^>]*data-char="male"/.test(els['cs-list'].innerHTML));
rafs.shift()(500); ok('personagem de corpo inteiro na escala 4x (192x256)', els['cs-fig'].style.width === '192px' && els['cs-fig'].style.height === '256px' && /player_male_sheet/.test(els['cs-fig'].style.backgroundImage));
rafs.shift()(625); ok('frente: primeiro passo aparece no sprite', els['cs-fig'].style.backgroundPosition === '-0px -0px');
rafs.shift()(875); ok('frente: alterna a perna por espelhamento', els['cs-fig'].style.transform === 'translateY(0px) scaleX(-1)');
rafs.shift()(2500); ok('anima: depois de 2,5 s está andando de lado (linha da direita)', els['cs-fig'].style.backgroundPosition.endsWith(`-${2 * 64 * 4}px`), els['cs-fig'].style.backgroundPosition);
rafs.shift()(4425); ok('costas: primeiro passo (linha de cima)', els['cs-fig'].style.backgroundPosition === '-0px -256px');
rafs.shift()(4550); ok('costas: passagem com balanço do corpo', els['cs-fig'].style.backgroundPosition === '-768px -256px' && els['cs-fig'].style.transform === 'translateY(-4px)');
rafs.shift()(4675); ok('costas: alterna a perna', els['cs-fig'].style.transform === 'translateY(0px) scaleX(-1)');
click(els['cs-list'], { dataset: { char: 'explorer_f' }, parentNode: null });
ok('clicar na Helena troca a ficha (história e qualidades)', /Helena/.test(els['cs-sheet'].innerHTML) && /bióloga/i.test(els['cs-sheet'].innerHTML) && /Metabolismo/.test(els['cs-sheet'].innerHTML));
key('ArrowDown'); ok('seta para baixo: próximo (Mateus)', /<h2>Mateus/.test(els['cs-sheet'].innerHTML));
key('ArrowDown'); ok('e volta ao início (Nawa)', /<h2>Nawa/.test(els['cs-sheet'].innerHTML));
key('Escape'); ok('Esc volta (devolve null) e fecha a tela', (await res) === null && els.charsel.hidden && !(winL.keydown || []).length && rafs.length === 0);
res = runCharSelect('female', {}); key('ArrowUp'); click(els['cs-start']);
ok('"Começar a aventura" devolve o escolhido (Mateus)', (await res) === 'explorer_m' && els.charsel.hidden);
res = runCharSelect('xyz', {}); key('Enter'); ok('id desconhecido: começa no primeiro; Enter confirma', (await res) === 'female');

window.matchMedia = () => ({ matches: true });
res = runCharSelect('female', {}); rafs.shift()(4700);
ok('movimento reduzido: mantém a pose frontal no DOM', els['cs-fig'].style.backgroundPosition === '-768px -0px' && els['cs-fig'].style.transform === 'translateY(0px)');
key('Escape'); await res;
delete window.matchMedia;

console.log(R.map(([c, n, e]) => `${c ? 'OK   ' : 'FALHA'} | ${n}${e && !c ? ' | ' + e : ''}`).join('\n'));
const f = R.filter(r => !r[0]).length; console.log(`\n${R.length - f} de ${R.length} verificações passaram${f ? ` | ${f} FALHAS` : ''}.`); process.exit(f ? 1 : 0);
