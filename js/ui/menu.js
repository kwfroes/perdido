import { VERSION, BUILD_DATE } from '../version.js';
import { CHARACTERS } from '../data/characters.js';
import { downloadSave, isNewer } from '../save/saveFile.js';
import { makePortableExport, readSaveFile, PORTABLE_MIME } from '../save/portableSave.js';
import { CONFIG } from '../core/config.js';
import { hasCharSelect, runCharSelect } from './charsel.js';
import { parseCode, randomSeedText, formatCode, DEFAULT_SIZE, MENU_DEFAULT_SIZE, GENERATOR_VERSION, ACTIVE_GENERATOR_VERSIONS, SIZES_BY_VERSION, FULL_CODE_RE } from '../world/seed.js';

const $ = (id) => document.getElementById(id);
const STORE = 'perdido.ultimo';
const CURRENT_SIZES = SIZES_BY_VERSION[GENERATOR_VERSION];

export function readHashCode() {
  try { const m = /[#&]seed=([^&]+)/.exec(location.hash || ''); return m ? decodeURIComponent(m[1]) : null; } catch { return null; }
}
export function writeHashCode(code) {
  try { history.replaceState(null, '', '#seed=' + encodeURIComponent(code)); } catch { /* ignora (ex.: file://) */ }
}
// P1: último personagem escolhido
const CHAR_STORE = 'perdido.ultimo.character';
function loadChar() { try { const v = localStorage.getItem(CHAR_STORE); return v && CHARACTERS[v] ? v : null; } catch { return null; } }
function saveChar(v) { try { localStorage.setItem(CHAR_STORE, v); } catch { /* ignora */ } }
function loadLast() { try { return JSON.parse(localStorage.getItem(STORE) || 'null'); } catch { return null; } }
function saveLast(v) { try { localStorage.setItem(STORE, JSON.stringify(v)); } catch { /* ignora */ } }

const fmtTime = (s) => { const m = Math.floor(s / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };
const esc = (t) => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Lista dos 3 espaços de jogo salvo (dentro do menu). Cliques por delegação: data-action + data-slot.
function renderSlots(el, slots, selected, pendingDelete) {
  if (!el) return;
  el.innerHTML = '<label>Jogos salvos</label>' + slots.map(s => {
    const sel = s.slot === selected ? ' selected' : '';
    if (s.summary) {
      const m = s.summary, del = pendingDelete === s.slot
        ? `<button type="button" data-action="delete-confirm" data-slot="${s.slot}" class="danger">Apagar mesmo</button><button type="button" data-action="delete-cancel" data-slot="${s.slot}">Não</button>`
        : `<button type="button" data-action="delete" data-slot="${s.slot}" title="Apagar">✕</button>`;
      return `<div class="slot${sel}" data-action="select" data-slot="${s.slot}"><span class="n">${s.slot}</span><span class="info"><b>${CHARACTERS[m.character] ? esc(CHARACTERS[m.character].short) : 'Partida ' + s.slot}</b><span class="d">Dia ${esc(m.day)} · ${esc(m.season)} · ${fmtTime(m.playTime)}${s.recovered ? ' · Cópia anterior recuperada' : ''}</span></span>`
        + `<button type="button" data-action="continue" data-slot="${s.slot}" class="primary small">Continuar</button><button type="button" data-action="export" data-slot="${s.slot}" title="Exportar este jogo para um arquivo" aria-label="Exportar o espaço ${s.slot} para um arquivo">⭳</button>${del}</div>`;
    }
    if (s.broken) return `<div class="slot broken${sel}" data-action="select" data-slot="${s.slot}"><span class="n">${s.slot}</span><span class="info">Partida com problema: ${esc(s.error)}</span>${pendingDelete === s.slot ? `<button type="button" data-action="delete-confirm" data-slot="${s.slot}" class="danger">Apagar mesmo</button><button type="button" data-action="delete-cancel" data-slot="${s.slot}">Não</button>` : `<button type="button" data-action="delete" data-slot="${s.slot}">✕</button>`}</div>`;
    return `<div class="slot empty${sel}" data-action="select" data-slot="${s.slot}"><span class="n">${s.slot}</span><span class="info">Vazio</span></div>`;
  }).join('') + `<p class="hint small">O novo jogo vai para o espaço ${selected}${slots.find(s => s.slot === selected && !s.empty) ? ' (substitui o que está lá)' : ''}.</p>`;
}

// Mostra o menu. Devolve (Promise):
//   { action: 'new', code, slot }   jogo novo com o código escolhido, salvo no espaço `slot`
//   { action: 'load', slot }        continuar o jogo salvo no espaço `slot`
// opts.error: mensagem a mostrar já na abertura. opts.slots: resultado de saveStore.list(). opts.onDelete(slot): apaga e devolve a lista nova.
export function runMenu(opts = {}) {
  if (typeof opts === 'string') opts = { error: opts };
  const initialError = opts.error || '';
  return new Promise((resolve) => {
    const slotsEl = $('slots'); let slots = opts.slots || [], pendingDelete = 0;
    let selected = (slots.find(s => s.empty) || slots[0] || { slot: 1 }).slot;
    const redraw = () => renderSlots(slotsEl, slots, selected, pendingDelete);
    // ---- 0.2.2: exportar / importar save (arquivo) ----
    const impBtn = document.getElementById('btn-import'), impFile = document.getElementById('file-import'), impMsg = document.getElementById('import-msg');
    const convertBtn = document.getElementById('btn-convert');
    let pendingImport = null, busy = false, converting = false;
    const say = (html, kind = '') => { if (!impMsg) return; impMsg.innerHTML = html; impMsg.className = 'hint small ' + kind; impMsg.hidden = !html; };
    const withIO = async (task) => {
      if (busy) return;
      busy = true; if (impBtn) impBtn.disabled = true; if(convertBtn)convertBtn.disabled=true;
      try { await task(); } catch (e) { say(esc(e?.message || 'Não foi possível concluir a operação.'), 'err'); }
      finally { busy = false; if (impBtn) impBtn.disabled = false; if(convertBtn)convertBtn.disabled=false; }
    };
    const doExport = n => withIO(async () => {
      pendingImport = null;
      if (!opts.onExport) { say('Exportar não está disponível aqui.', 'err'); return; }
      say('Preparando arquivo .perdido…');
      const r = await opts.onExport(n); if (!r || !r.ok) { say('Não consegui ler o espaço ' + n + ': ' + esc((r && r.error) || 'erro'), 'err'); return; }
      const f = await makePortableExport(r.data, { slot: n, gameVersion: VERSION });
      if (downloadSave(f.name, f.bytes, PORTABLE_MIME)) say(`Exportei o espaço ${n}: <b>${esc(f.name)}</b>. Guarde o arquivo; para voltar, use "Importar partida".`, 'ok');
      else say('O navegador não deixou baixar o arquivo.', 'err');
    });
    const targetSlot = () => { const cur = slots.find(s => s.slot === selected); if (cur && cur.empty) return selected; const free = slots.find(s => s.empty); return free ? free.slot : selected; };
    const finishImport = async (n, data, summary, warn = '') => {
      if (!opts.onImport) { say('Importar não está disponível aqui.', 'err'); return; }
      say('Gravando jogo no espaço ' + n + '…');
      const r = await opts.onImport(n, data); if (!r || !r.ok) { say('Não consegui gravar no espaço ' + n + ': ' + esc((r && r.error) || 'erro'), 'err'); return; }
      slots = r.slots || slots; selected = n; pendingImport = null; redraw();
      say(`Save importado no espaço ${n}: <b>${esc(summary.code)}</b>, dia ${esc(summary.day)}${summary.season ? ' · ' + esc(summary.season) : ''}. Clique em Continuar.${warn}`, 'ok');
    };
    const onFile = () => withIO(async () => {
      const f = impFile && impFile.files && impFile.files[0]; if (!f) return;
      pendingImport = null;
      if (impFile) impFile.value = ''; // permite escolher o mesmo arquivo de novo
      say('Lendo e verificando o arquivo…');
      const p = await readSaveFile(f,{allowLegacy:converting}); if (!p.ok) { say(esc(p.error), 'err'); return; }
      if (converting) {
        if(!p.legacy){say('Este arquivo já está no formato .perdido; não precisa converter.','ok');return;}
        const out=await makePortableExport(p.data,{gameVersion:VERSION,slot:0});
        const downloaded=downloadSave(out.name,out.bytes,PORTABLE_MIME);say(downloaded?'Conversão concluída. Nenhum espaço foi alterado. Guarde o JSON original até testar o .perdido.':'Não consegui baixar o arquivo convertido.', downloaded?'ok':'err');
        return;
      }
      const n = targetSlot(), cur = slots.find(s => s.slot === n);
      const warn = (p.from && isNewer(p.from, VERSION) ? ` Atenção: o arquivo veio de um jogo mais novo (v${esc(p.from)}); algumas coisas podem não aparecer.` : '')
        + (p.legacy ? ' Formato JSON legado: suporte temporário. Exporte este espaço novamente para obter um .perdido e guarde o original até testar.' : '');
      if (cur && !cur.empty) {
        pendingImport = { n, data: p.data, summary: p.summary, warn };
        say(`O arquivo tem <b>${esc(p.summary.code)}</b> (dia ${esc(p.summary.day)}). O espaço ${n} já tem um jogo: substituir?${warn}<br><button type="button" data-action="import-confirm" class="danger">Substituir o espaço ${n}</button><button type="button" data-action="import-cancel">Cancelar</button>`);
        return;
      }
      await finishImport(n, p.data, p.summary, warn);
    });
    const onImpMsg = async (e) => { if (busy) return; const a = e.target && e.target.dataset && e.target.dataset.action; if (!a) return;
      if (a === 'import-cancel') { pendingImport = null; say(''); } else if (a === 'import-confirm' && pendingImport) {
        const q = pendingImport; pendingImport = null; await withIO(() => finishImport(q.n, q.data, q.summary, q.warn));
      } };
    const onImpClick = () => { if (!busy && impFile && impFile.click) {converting=false;impFile.accept=".perdido,application/octet-stream";impFile.click();} };
    const onConvertClick=()=>{if(!busy&&impFile?.click){converting=true;impFile.accept=".json,application/json";impFile.click();}};
    if(convertBtn)convertBtn.addEventListener('click',onConvertClick);
    if (impBtn) impBtn.addEventListener('click', onImpClick);
    if (impFile) impFile.addEventListener('change', onFile);
    if (impMsg) impMsg.addEventListener('click', onImpMsg);
    const onSlots = async (e) => {
      if (busy) return;
      let t = e.target; while (t && t !== slotsEl && !(t.dataset && t.dataset.action)) t = t.parentNode;
      if (!t || !t.dataset) return; const a = t.dataset.action, n = +t.dataset.slot; if (!n) return;
      if (e.stopPropagation) e.stopPropagation();
      if (a === 'continue') { cleanup(); menu.hidden = true; if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); resolve({ action: 'load', slot: n }); return; }
      if (a === 'export') { await doExport(n); return; }
      if (a === 'delete') pendingDelete = n;
      else if (a === 'delete-cancel') pendingDelete = 0;
      else if (a === 'delete-confirm') { pendingDelete = 0; if (opts.onDelete) await withIO(async () => {
        const r = await opts.onDelete(n);
        if (Array.isArray(r)) slots = r;
        else if (r?.ok) slots = r.slots;
        else say(esc(r?.error || 'Não foi possível apagar.'), 'err');
      }); }
      else if (a === 'select') selected = n;
      closeConfirm();
      redraw();
    };
    const ver = document.getElementById('app-version'); if (ver) ver.textContent = `v${VERSION} · ${BUILD_DATE}`;   // versão visível no menu inicial
    const menu = $('menu'), input = $('seed-input'), err = $('seed-error'), note = $('seed-note');
    const advEl=$('advanced-options'),adv=advEl?.tagName==='DETAILS'?advEl:null;
    const choiceNote=$('world-choice-note'),confirmEl=$('new-confirm'),confirm=confirmEl?.tagName==='DIV'?confirmEl:null;
    const yes=confirm?$('new-confirm-yes'):null,no=confirm?$('new-confirm-no'):null;
    if(adv)adv.open=false;
    const closeConfirm=()=>{if(confirm)confirm.hidden=true;};closeConfirm();
    const sharedNote=t=>{if(choiceNote?.tagName==='P'){choiceNote.textContent=t;choiceNote.hidden=!t;}};
    const radios = [...document.querySelectorAll('input[name=size]')];
    let character = loadChar() || CONFIG.PLAYER.DEFAULT;                 // último escolhido (a escolha é na tela seguinte)
    const getSize = () => (radios.find(r => r.checked) || {}).value || MENU_DEFAULT_SIZE;
    let afterSize = () => {};
    const setSize = (v) => { radios.forEach(r => { r.checked = r.value === v; }); afterSize(); };   // v inexistente = nenhum marcado
    const sizeNote = document.getElementById('size-note'), E_TEXT = 'O Enorme leva alguns segundos para gerar. Tem cavernas, ilhas de vila, roça abandonada e ruínas.';
    const updateSizeNote = () => { if (!sizeNote) return; const g = getSize() === 'G';
      sizeNote.textContent = g ? 'Atenção: o 200×200 não está sendo atualizado por enquanto. Ele não tem cavernas, ilhas de vila, roça abandonada nem ruínas. Para a versão completa do jogo, escolha o Enorme.' : E_TEXT;
      if (sizeNote.classList) sizeNote.classList.toggle('warn', g); };
    afterSize = updateSizeNote; radios.forEach(r => r.addEventListener('change', updateSizeNote));
    const showError = (t) => { err.textContent = t; err.hidden = !t; };
    const showNote = (t) => { if (note) { note.textContent = t; note.hidden = !t; } };

    // Mostra um código no formulário. Versão atual: semente + tamanho nos controles.
    // Versão antiga (ou tamanho que a versão atual não tem): o código completo fica no campo e vale ele (recria o mundo exato).
    const showCode = (code) => {
      if (code.version === GENERATOR_VERSION && CURRENT_SIZES[code.size]) { input.value = code.seed; setSize(code.size); showNote(''); }
      else { input.value = formatCode(code); setSize(null); showNote(`Código do gerador v${code.version}: ${ACTIVE_GENERATOR_VERSIONS.includes(code.version) ? "versão anterior compatível" : "legado congelado, sem novas atualizações"}. O código original será usado. Para usar o gerador atual, escolha um tamanho abaixo.`); }
    };

    // valor inicial: tentativa anterior (em caso de erro) > link compartilhado > mundo novo aleatório
    const fromHash = opts.useHash===false?null:readHashCode(), last = loadLast();
    const hashParsed = fromHash ? parseCode(fromHash) : null;
    sharedNote('');
    if(opts.retryCode){showCode(opts.retryCode);if(adv)adv.open=true;}
    else if (hashParsed && hashParsed.ok) {showCode(hashParsed.code);sharedNote('Você vai explorar um mundo compartilhado.');}
    else if (initialError && last && last.seed && last.size && CURRENT_SIZES[last.size]) { input.value = last.seed; setSize(last.size); showNote(''); }
    else { input.value = randomSeedText(); setSize(MENU_DEFAULT_SIZE); showNote(''); }

    updateSizeNote();
    const startPlay = () => {
      closeConfirm();
      if (busy) return;
      if (opts.storageError) { showError(opts.storageError); return; }
      const r = parseCode(input.value, getSize());
      if (!r.ok) { showError(r.error); if(adv)adv.open=true; input.focus(); return; }
      showError('');
      if (r.code.version === GENERATOR_VERSION) saveLast({ seed: r.code.seed, size: r.code.size });
      const go = (ch) => {
        character = ch; saveChar(character); cleanup(); menu.hidden = true;
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();   // o foco não pode ficar num botão escondido
        resolve({ action: 'new', code: r.code, slot: selected, character });
      };
      if (!hasCharSelect()) { go(character); return; }                    // sem a tela (testes): segue com o último escolhido
      // 2º passo: escolher o personagem numa tela própria; "Voltar" devolve ao formulário
      menu.hidden = true; if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      const sizeLabel = r.code.version === GENERATOR_VERSION ? ({ G: 'Grande 200×200', E: 'Enorme 400×400' })[r.code.size] || r.code.size : `código ${formatCode(r.code)}`;
      runCharSelect(character, { seed: r.code.version === GENERATOR_VERSION ? r.code.seed : formatCode(r.code), sizeLabel, slot: selected, advanced: adv?adv.open:false }).then((ch) => {
        if (ch) go(ch); else { menu.hidden = false; if(adv?.open) input.focus(); else $('btn-play').focus(); }
      });
    };
    const play = () => {
      if(busy)return;
      if(confirm&&slots.some(s=>s.slot===selected&&!s.empty)){confirm.hidden=false;yes?.focus();return;}
      startPlay();
    };
    const random = () => { sharedNote(''); input.value = randomSeedText(); setSize(getSize() in CURRENT_SIZES ? getSize() : MENU_DEFAULT_SIZE); showNote(''); showError(''); };
    const onKey = (e) => { if (e.key === 'Enter') { e.preventDefault(); play(); } };
    // Ao colar (ou sair do campo) com um código completo: ajusta os controles. Não mexe enquanto o jogador digita.
    const normalize = () => {
      if (!FULL_CODE_RE.test(String(input.value).trim().toUpperCase())) return;
      const r = parseCode(input.value, getSize());
      if (r.ok) { showCode(r.code); showError(''); } else showError(r.error);
    };
    const onPaste = () => setTimeout(normalize, 0);
    const onSize = () => { sharedNote('');                                           // escolher um tamanho a mão = usar o gerador atual
      const m = FULL_CODE_RE.test(String(input.value).trim().toUpperCase()) ? parseCode(input.value) : null;
      if (m && m.ok) input.value = m.code.seed;
      showNote(''); showError('');
    };
    const cleanup = () => {
      $('btn-play').removeEventListener('click', play); $('btn-random').removeEventListener('click', random);
      input.removeEventListener('keydown', onKey); input.removeEventListener('paste', onPaste); input.removeEventListener('blur', normalize);
      radios.forEach(r => {r.removeEventListener('change', onSize);r.removeEventListener('change',updateSizeNote);});
      yes?.removeEventListener('click',startPlay);no?.removeEventListener('click',closeConfirm);
      if (slotsEl) slotsEl.removeEventListener('click', onSlots);
      const off = (el, t, f) => { if (el && el.removeEventListener) el.removeEventListener(t, f); }; off(impBtn, 'click', onImpClick); off(convertBtn,'click',onConvertClick); off(impFile, 'change', onFile); off(impMsg, 'click', onImpMsg); say('');
    };
    yes?.addEventListener('click',startPlay);no?.addEventListener('click',closeConfirm);
    $('btn-play').addEventListener('click', play); $('btn-random').addEventListener('click', random);
    input.addEventListener('keydown', onKey); input.addEventListener('paste', onPaste); input.addEventListener('blur', normalize);
    radios.forEach(r => r.addEventListener('change', onSize));
    if (slotsEl) { slotsEl.addEventListener('click', onSlots); redraw(); }
    showError(initialError);
    menu.hidden = false; if(adv?.open){input.focus();input.select();}else $('btn-play').focus();
  });
}
// O gerador mudou desde o save: pergunta o que fazer. Devolve (Promise) 'load' | 'new'.
export function askMismatch(code) {
  return new Promise((resolve) => {
    const box = $('mismatch'), menu = $('menu');
    if (!box) { resolve('load'); return; }
    box.innerHTML = `<p><b>O mundo deste save mudou.</b> O jogo foi atualizado depois que você salvou <code>${esc(code)}</code>. `
      + 'Dá para carregar mesmo assim (o que não fizer mais sentido é descartado e você volta para um lugar seguro) ou começar de novo com a mesma semente.</p>'
      + '<button type="button" data-action="mismatch-load" class="primary">Carregar mesmo assim</button> <button type="button" data-action="mismatch-new">Começar de novo</button>';
    box.hidden = false; menu.hidden = false; menu.classList && menu.classList.add('asking');
    const on = (e) => { const a = e.target && e.target.dataset && e.target.dataset.action; if (a !== 'mismatch-load' && a !== 'mismatch-new') return;
      box.removeEventListener('click', on); box.hidden = true; menu.hidden = true; menu.classList && menu.classList.remove('asking'); resolve(a === 'mismatch-load' ? 'load' : 'new'); };
    box.addEventListener('click', on);
  });
}
export { formatCode };
