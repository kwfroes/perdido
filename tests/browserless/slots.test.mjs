// Os 3 espaços de jogo salvo no menu, de ponta a ponta (DOM simulado):   node tests/browserless/slots.test.mjs
// jogo novo no espaço 1 -> joga -> F2 salva -> menu mostra o resumo -> Continuar recupera tudo; espaço 2 independente; apagar; save quebrado; mundo mudado.
process.env.NOAUTO = '1'; process.env.W = '1920'; process.env.H = '1080';
const mk = (extra = {}) => { const l = {}; return Object.assign({ l, addEventListener: (t, f) => (l[t] || (l[t] = [])).push(f), removeEventListener: (t, f) => { l[t] = (l[t] || []).filter(x => x !== f); }, focus() {}, select() {}, blur() {}, hidden: true, value: '', textContent: '', innerHTML: '', checked: false, classList: { add() {}, remove() {} } }, extra); };
const dom = { menu: mk(), 'seed-input': mk(), 'seed-error': mk(), 'seed-note': mk(), 'btn-play': mk(), 'btn-random': mk(), slots: mk(), mismatch: mk(), 'new-confirm':mk({tagName:'DIV'}),'new-confirm-yes':mk(),'new-confirm-no':mk() };
const radios = ['G', 'E'].map(v => mk({ value: v, checked: v === 'G' }));
globalThis.__dom = dom; globalThis.__radios = radios;
const loading={visible:false,events:[]};
globalThis.__perdidoBoot={stage(){},progress(){},ready(){},loadingStart(s){loading.visible=true;loading.events.push(['start',s]);},loadingProgress(s,f){loading.events.push(['progress',s,f]);},loadingEnd(){loading.visible=false;loading.events.push(['end']);}};
const { fire, step } = await import('./harness.mjs');
const R = []; const ok = (n, c, e = '') => R.push([c, n, e]);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const until = async (f, ms = 30000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (f()) return true; await sleep(5); } return false; };
const click = (el) => (el.l.click || []).slice().forEach(f => f({ preventDefault() {} }));
const slotClick = (action, slot) => (dom.slots.l.click || []).slice().forEach(f => f({ target: { dataset: { action, slot: String(slot) } }, stopPropagation() {} }));
const menuShown = () => dom.menu.hidden === false;
const G = () => globalThis.__game, A = () => globalThis.__app;
const skipIntro = async () => {if(G()?.prologue){fire('keydown','Escape');fire('keyup','Escape');await until(()=>!G()?.prologue);}};
const F2 = async () => { await skipIntro(); fire('keydown', 'F2'); fire('keyup', 'F2'); return until(menuShown); };
const store = globalThis.__store;
const pickG = () => radios.forEach(r => { r.checked = r.value === 'G'; (r.l.change || []).slice().forEach(f => f({})); });   // como o jogador: escolhe o 200x200 (o padrão do menu agora é o 400x400)

ok('menu abre com os 3 espaços vazios', await until(menuShown) && /Vazio/.test(dom.slots.innerHTML) && (dom.slots.innerHTML.match(/class="slot empty/g) || []).length === 3);
// ---- jogo novo no espaço 1 ----
slotClick('select', 1); dom['seed-input'].value = 'ESPACO UM'; pickG(); click(dom['btn-play']);
ok('jogo novo começa', await until(() => G() && G().world && G().world.code === 'V7-G-ESPACO UM'));
ok('o jogo novo já ocupa o espaço 1 (salvo ao começar)', await until(() => !!store['perdido.save.1']));
await skipIntro();
const g1 = G(); g1.clock.setMinutes(g1.clock.minutes + 3 * 1440 + 200); g1.applyCalendar();
g1.player.x = g1.world.start.x + 40; g1.player.y = g1.world.start.y + 10; g1.items.pitanga = 7;
// Simula ausência de quota: o F2 deve manter a sessão viva, não perder a partida.
const realSave = A().store.save;
A().store.save = async () => ({ ok: false, error: 'Quota excedida (teste)' });
fire('keydown', 'F2'); fire('keyup', 'F2');
ok('F2 com falha de gravação não volta ao menu', await until(() => A().lastSave?.reason === 'menu' && !A().lastSave.ok && !A().savingMenu) && !menuShown() && G() === g1 && A().mode === 'playing');
A().store.save = realSave;
ok('F2 salva e volta ao menu', await F2() && A().lastSave && A().lastSave.ok && A().lastSave.reason === 'menu');
ok('menu mostra personagem, dia 4 e Chuvas; semente discreta, dois espaços vazios', /Nawa/.test(dom.slots.innerHTML) && !/ESPACO UM/.test(dom.slots.innerHTML) && /Dia 4/.test(dom.slots.innerHTML) && (dom.slots.innerHTML.match(/class="slot empty/g) || []).length === 2, dom.slots.innerHTML.slice(0, 200));
// ---- continuar ----
const before = JSON.stringify((({ savedAt, playTime, ...r }) => r)(JSON.parse(store['perdido.save.1'])));   // o que foi de fato salvo pelo F2
loading.events.length=0;slotClick('continue', 1);
ok('Continuar carrega o espaço 1', await until(() => G() && G() !== g1 && G().world && G().world.code === 'V7-G-ESPACO UM'));
ok('carregamento do save: painel, progresso da restauração e encerramento',!loading.visible&&loading.events.some(e=>e[0]==='start'&&/Lendo o jogo salvo/.test(e[1]))&&loading.events.some(e=>e[0]==='progress'&&e[2]===.93)&&loading.events.some(e=>e[2]===1));
G().clock.paused = true; const after = JSON.stringify((({ savedAt, playTime, ...r }) => r)(G().serialize()));
{
  const a = JSON.parse(after), b = JSON.parse(before), dm = Math.abs(a.clock.minutes - b.clock.minutes);
  delete a.clock.minutes; delete b.clock.minutes;
  // O relógio foi saltado três dias acima; durante a restauração a fauna normaliza
  // dia de familiaridade, metas e necessidades. Não comparar temporários de IA.
  const stableAgents = q => ({ fingerprint: q.fingerprint,
    animals: q.animals.map(z => ({ id: z.id, species: z.species, hp: z.hp, traits: z.mind.traits, trust: z.familiarity?.trust ?? 0 })),
    npcs: q.npcs.map(z => z.id), villages: q.villages.map(z => z.id) });
  ok('identidade, fingerprint, atributos e confiança da fauna preservados', JSON.stringify(stableAgents(a.agents)) === JSON.stringify(stableAgents(b.agents)));
  delete a.agents; delete b.agents;
  ok(`estado carregado é idêntico ao salvo (posição, personagem, canoa, itens, delta; relógio ${dm.toFixed(2)} min de diferença = quadros rodados depois de carregar)`, JSON.stringify(a) === JSON.stringify(b) && dm < 1, 'diferenças: ' + Object.keys(a).filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k])).join(', '));
}
G().clock.paused = false;
// ---- espaço 2 independente ----
await F2(); slotClick('select', 2); dom['seed-input'].value = 'ESPACO DOIS'; pickG(); click(dom['btn-play']);
ok('jogo novo no espaço 2', await until(() => G() && G().world && G().world.code === 'V7-G-ESPACO DOIS') && await until(() => !!store['perdido.save.2']));
await F2();
ok('espaço 1 continua intacto e o 2 aparece no menu', (dom.slots.innerHTML.match(/data-action="continue"/g)||[]).length===2 && JSON.parse(store['perdido.save.1']).items.pitanga === 7 && JSON.parse(store['perdido.save.2']).code==='V7-G-ESPACO DOIS');
// ---- substituição exige confirmação; cancelar conserva a partida ----
slotClick('select',1);click(dom['btn-play']);ok('novo jogo em espaço ocupado pede confirmação',!dom['new-confirm'].hidden&&menuShown());
click(dom['new-confirm-no']);ok('cancelar preserva o espaço',dom['new-confirm'].hidden&&JSON.parse(store['perdido.save.1']).items.pitanga===7);
 // ---- apagar (com confirmação) ----
slotClick('delete', 2); ok('apagar pede confirmação (nada apagado ainda)', /Apagar mesmo/.test(dom.slots.innerHTML) && !!store['perdido.save.2']);
slotClick('delete-cancel', 2); ok('"Não" cancela', !/Apagar mesmo/.test(dom.slots.innerHTML) && !!store['perdido.save.2']);
slotClick('delete', 2); slotClick('delete-confirm', 2); await sleep(30);
ok('"Apagar mesmo" apaga o espaço 2; o 1 fica', !store['perdido.save.2'] && !!store['perdido.save.1'] && !(dom.slots.innerHTML.includes('data-action="continue" data-slot="2"')));
// ---- save quebrado ----
store['perdido.save.3'] = '{isso não é json'; slotClick('select', 3); await sleep(10);
click(dom['btn-random']); dom['seed-input'].value = 'TEMP'; pickG(); click(dom['btn-play']); click(dom['new-confirm-yes']); await until(() => G() && G().world && G().world.code === 'V7-G-TEMP'); await F2();
store['perdido.save.3'] = '{isso não é json'; slotClick('select', 1); slotClick('delete-cancel', 1); await sleep(20);
dom.menu.hidden = true; slotClick('continue', 3);
ok('Continuar num save quebrado volta ao menu com mensagem clara (sem travar)', await until(() => menuShown() && /Espaço 3/.test(dom['seed-error'].textContent)), dom['seed-error'].textContent);
ok('erro de save também encerra o painel de loading',!loading.visible);
// ---- mundo mudou ----
const s1 = JSON.parse(store['perdido.save.1']); s1.fingerprint = '00000000'; if(s1.agents)s1.agents.fingerprint=s1.fingerprint;if(s1.ecology)s1.ecology.fingerprint=s1.fingerprint; store['perdido.save.1'] = JSON.stringify(s1);
slotClick('continue', 1);
ok('mundo mudou: pergunta antes de carregar', await until(() => dom.mismatch.hidden === false && /mudou/.test(dom.mismatch.innerHTML)));
ok('aviso de incompatibilidade não fica atrás do painel de loading',!loading.visible);
(dom.mismatch.l.click || []).forEach(f => f({ target: { dataset: { action: 'mismatch-load' } } }));
ok('"Carregar mesmo assim" carrega e avisa', await until(() => G() && G().world && G().world.code === 'V7-G-ESPACO UM' && G().restoreNotes.some(t => /mudou/.test(t))));
let err = null; try { step(30); } catch (e) { err = e; } ok('joga depois de carregar sem erro', !err, String(err));
console.log(R.map(([c, n, e]) => `${c ? 'OK   ' : 'FALHA'} | ${n}${e && !c ? ' | ' + e : ''}`).join('\n'));
const f = R.filter(r => !r[0]).length; console.log(`\n${R.length - f} de ${R.length} verificações passaram${f ? ` | ${f} FALHAS` : ''}.`); process.exit(f ? 1 : 0);
