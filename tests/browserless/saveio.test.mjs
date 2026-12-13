// 0.3.8b — Exportar e importar save pelo menu (F2), de ponta a ponta (DOM simulado):   node tests/browserless/saveio.test.mjs
// jogo novo -> F2 -> exportar o espaço (arquivo) -> importar em outro espaço -> Continuar; arquivo ruim; substituir com confirmação.
process.env.NOAUTO = '1'; process.env.W = '1920'; process.env.H = '1080';
const mk = (extra = {}) => { const l = {}; return Object.assign({ l, addEventListener: (t, f) => (l[t] || (l[t] = [])).push(f), removeEventListener: (t, f) => { l[t] = (l[t] || []).filter(x => x !== f); }, focus() {}, select() {}, blur() {}, hidden: true, value: '', textContent: '', innerHTML: '', checked: false, classList: { add() {}, remove() {} } }, extra); };
const dom = { menu: mk(), 'seed-input': mk(), 'seed-error': mk(), 'seed-note': mk(), 'btn-play': mk(), 'btn-random': mk(), slots: mk(), mismatch: mk(), 'btn-import': mk(), 'btn-convert': mk(), 'file-import': mk(), 'import-msg': mk() };
const radios = ['G', 'E'].map(v => mk({ value: v, checked: v === 'G' }));
globalThis.__dom = dom; globalThis.__radios = radios;
const { fire, step } = await import('./harness.mjs');
const R = []; const ok = (n, c, e = '') => R.push([c, n, e]);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const until = async (f, ms = 30000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (f()) return true; await sleep(5); } return false; };
const click = (el) => (el.l.click || []).slice().forEach(f => f({ preventDefault() {} }));
const slotClick = (action, slot) => (dom.slots.l.click || []).slice().forEach(f => f({ target: { dataset: { action, slot: String(slot) } }, stopPropagation() {} }));
const menuShown = () => dom.menu.hidden === false;
const G = () => globalThis.__game, A = () => globalThis.__app;
const F2 = async () => { fire('keydown', 'F2'); fire('keyup', 'F2'); return until(menuShown); };
const store = globalThis.__store;
const pickG = () => radios.forEach(r => { r.checked = r.value === 'G'; (r.l.change || []).slice().forEach(f => f({})); });   // como o jogador: escolhe o 200x200 (o padrão do menu agora é o 400x400)

ok('menu abre com os 3 espaços vazios', await until(menuShown) && /Vazio/.test(dom.slots.innerHTML) && (dom.slots.innerHTML.match(/class="slot empty/g) || []).length === 3);
// ---- jogo novo no espaço 1 ----
import { resolveObjectURL } from 'node:buffer';
// DOM mínimo para o download: <a>, document.body e URL.createObjectURL (o do Node)
const downloads = []; const realCreate = document.createElement;
document.createElement = (t) => t === 'a' ? { style: {}, click() { downloads.push({ href: this.href, name: this.download }); } } : realCreate(t);
document.body = { appendChild() {}, removeChild() {} };
const readDownload = async (d) => { const b = resolveObjectURL(d.href); return b ? new Uint8Array(await b.arrayBuffer()) : null; };
const { parsePortableImport } = await import('../../js/save/portableSave.js');
const { makeExport } = await import('../../js/save/saveFile.js');
const msg = () => dom['import-msg'], pickFile = async (data, name = typeof data === 'string' ? 'teste.json' : 'teste.perdido') => { dom['file-import'].files = [new File([data], name)]; await Promise.all((dom['file-import'].l.change || []).slice().map(f => f({}))); };
const msgClick = (action) => (msg().l.click || []).slice().forEach(f => f({ target: { dataset: { action } } }));
const slotsHtml = () => dom.slots.innerHTML, slotCount = () => (slotsHtml().match(/class="slot( selected)?"/g) || []).length;

ok('menu abre com os 3 espaços vazios e o botão Importar existe', await until(menuShown) && slotCount() === 0 && !!dom['btn-import']);
ok('espaço vazio não tem botão de exportar', !/data-action="export"/.test(slotsHtml()));
// ---- jogo novo no espaço 1, joga um pouco e F2 ----
slotClick('select', 1); dom['seed-input'].value = 'ESPACO IO'; pickG(); click(dom['btn-play']);
ok('jogo novo começa', await until(() => G() && G().world && G().world.code === 'V5-G-ESPACO IO'));
ok('novo jogo tem prólogo; pular permite salvar normalmente',!!G().prologue&&G().finishPrologue());
{const p=G().player;const q=[[96,0],[-96,0],[0,96],[0,-96],[32,0],[-32,0]].find(([dx,dy])=>G().footFreeOnLand(p.x+dx,p.y+dy));if(q){p.x+=q[0];p.y+=q[1];}} G().items.ovo_calango = 5; G().vitals.set('water', 37); G().vitals.poisonBy(22); G().lanternOff = true; step(10);
const px = Math.round(G().player.x), py = Math.round(G().player.y);
ok('F2 volta ao menu com o espaço 1 salvo e o botão ⭳ aparece nele', await F2() && /data-action="export" data-slot="1"/.test(slotsHtml()) && !/data-action="export" data-slot="2"/.test(slotsHtml()));
// ---- exportar ----
slotClick('export', 1); await until(() => downloads.length === 1 && /Exportei/.test(msg().innerHTML));
ok('exportar baixa 1 arquivo .perdido com o nome do mundo, dia e espaço', downloads.length === 1 && /^perdido_V5-G-ESPACO-IO_dia\d+_espaco1\.perdido$/.test(downloads[0].name), JSON.stringify(downloads));
const fileText = await readDownload(downloads[0]);
const parsed = await parsePortableImport(fileText);
ok('o arquivo binário contém o save (código, itens, vitais, lanterna)', parsed.ok && parsed.data.code === 'V5-G-ESPACO IO' && parsed.data.items.ovo_calango === 5 && Math.abs(parsed.data.vitals.water - 37) < 1 && parsed.data.lanternOff === true);
ok('aviso de sucesso na tela (nome do arquivo)', msg().hidden === false && /Exportei o espaço 1/.test(msg().innerHTML) && /ok/.test(msg().className), msg().innerHTML);
slotClick('export', 2); await sleep(30); ok('exportar espaço vazio: não baixa nada', downloads.length === 1);
// ---- importar: o destino é o primeiro espaço vazio (o 1 está ocupado) ----
await pickFile(fileText);
ok('importar com o espaço 1 ocupado: vai para o primeiro vazio (2), sem perguntar, e avisa', /Save importado no espaço 2/.test(msg().innerHTML) && /V5-G-ESPACO IO/.test(msg().innerHTML) && /data-slot="2"/.test(slotsHtml()) && !!store['perdido.save.2'], msg().innerHTML);
ok('o espaço 2 ficou igual ao 1 (mesmo save)', store['perdido.save.2'] === JSON.stringify(parsed.data));
ok('o espaço 1 continua como estava', JSON.parse(store['perdido.save.1']).code === 'V5-G-ESPACO IO');
await pickFile(makeExport(parsed.data).text); ok('JSON legado recusado sem alterar slot', /somente .perdido/.test(msg().innerHTML) && !store['perdido.save.3']);
await pickFile(fileText);ok('terceiro espaço recebe arquivo oficial', !!store['perdido.save.3']);
// ---- sem espaço vazio: pergunta antes de substituir ----
const before = store['perdido.save.3']; await pickFile(fileText);
ok('todos ocupados: pergunta antes de substituir o espaço escolhido', /já tem um jogo: substituir\?/.test(msg().innerHTML) && /data-action="import-confirm"/.test(msg().innerHTML) && store['perdido.save.3'] === before, msg().innerHTML);
msgClick('import-cancel'); ok('Cancelar: some a pergunta e nada muda', msg().hidden === true && store['perdido.save.3'] === before);
{ const tampered = fileText.slice(); tampered[tampered.length-1] ^= 1; await pickFile(tampered);
  ok('arquivo alterado depois de exportar é recusado, e nada é gravado', /alterado ou está danificado/.test(msg().innerHTML) && /err/.test(msg().className) && store['perdido.save.3'] === before, msg().innerHTML); }
await pickFile('isto não é um save'); ok('arquivo que não é save: erro claro na tela', /somente .perdido|não é um arquivo de save|JSON válido/.test(msg().innerHTML) && /err/.test(msg().className));
await pickFile(fileText); msgClick('import-confirm'); await until(() => /Save importado no espaço 3/.test(msg().innerHTML));
ok('Substituir: grava e avisa; o menu continua', /Save importado no espaço 3/.test(msg().innerHTML) && menuShown());
// ---- conversão sem importar em nenhum slot ----
const allBefore=JSON.stringify(store);
dom['file-import'].click=()=>{};
click(dom['btn-convert']);
await pickFile(makeExport(parsed.data).text);
ok('converter JSON legado produz .perdido sem alterar nenhum espaço', /Conversão concluída/.test(msg().innerHTML)&&JSON.stringify(store)===allBefore&&downloads.length===2);
const converted=await parsePortableImport(await readDownload(downloads[1]));
ok('arquivo convertido preserva a partida', converted.ok&&JSON.stringify(converted.data)===JSON.stringify(parsed.data));
click(dom['btn-import']);
// ---- continuar o importado: tudo volta (posição, itens, água, veneno, lanterna apagada) ----
slotClick('continue', 2);
ok('Continuar o espaço importado carrega o mundo certo', await until(() => G() && G().world && G().world.code === 'V5-G-ESPACO IO' && G().items.ovo_calango === 5));
ok('save importado não repete prólogo',!G().prologue);
ok('posição, água, veneno e lanterna apagada voltaram', Math.abs(G().player.x - px) < 3 && Math.abs(G().player.y - py) < 3 && Math.abs(G().vitals.water - 37) < 2 && G().vitals.poison > 10 && G().lanternOff === true, `${G().player.x},${G().player.y} ${G().vitals.water} ${G().vitals.poison}`);
let err = null; try { step(30); } catch (e2) { err = e2; } ok('joga depois de importar sem erro', !err, String(err));
const F2r = async () => { for (let i = 0; i < 40 && !menuShown(); i++) { fire('keydown', 'F2'); fire('keyup', 'F2'); await sleep(100); } return menuShown(); };
ok('ao voltar ao menu (F2) os ouvintes antigos foram removidos (um clique no botão abre só 1 seletor)', await F2r() && (dom['btn-import'].l.click || []).length === 1 && (dom['file-import'].l.change || []).length === 1, `${(dom['btn-import'].l.click || []).length} ${(dom['file-import'].l.change || []).length}`);
console.log(R.map(([c, n, e2]) => `${c ? 'OK   ' : 'FALHA'} | ${n}${e2 && !c ? ' | ' + e2 : ''}`).join('\n'));
const f = R.filter(r => !r[0]).length; console.log(`\n${R.length - f} de ${R.length} verificações passaram${f ? ` | ${f} FALHAS` : ''}.`); process.exit(f ? 1 : 0);
