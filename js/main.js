import {prepareTravel,travelOffer} from './game/regionTravel.js';
import {validateSave} from './save/saveData.js';
import { CONFIG } from './core/config.js';
import { GameLoop } from './core/gameLoop.js';
import { Input } from './core/input.js';
import { Renderer } from './engine/renderer.js';
import {loadNpcProfiles} from './systems/npcProfiles.js';
import { loadAssets } from './engine/assets.js';
import { generateWorld } from './world/index.js';
import { parseCode, formatCode } from './world/seed.js';
import { Session } from './game/session.js';
import { runMenu, writeHashCode, askMismatch } from './ui/menu.js';
import { getSaveStore } from './save/saveStore.js';
import { worldFingerprint } from './save/worldState.js';
import { TouchControls } from './ui/touchControls.js';

const canvas = document.getElementById('game');
let uiCanvas = document.getElementById('game-ui');
if (!uiCanvas && canvas.parentNode) {
  uiCanvas = document.createElement('canvas'); uiCanvas.id = 'game-ui'; uiCanvas.setAttribute('aria-hidden', 'true'); canvas.parentNode.appendChild(uiCanvas);
}
const renderer = new Renderer(canvas, uiCanvas);
const input = new Input();

// ---- estado de alto nível: boot | menu | generating | playing ----
const app = globalThis.__app = { mode: 'boot', session: null, status: 'Carregando...', progress: 0, code: '', error: '', wantMenu: null,
  store: null, slot: null, saveTimer: 0, lastSave: null, blocked: false, saveQueue:Promise.resolve(), travel:null };   // blocked = celular em retrato (pausa tudo)
const touch = app.touch = new TouchControls(input, renderer, app);

// Serializa commits de autosave, saída e travessia na ordem de solicitação.
function persist(slot,data){
  const snapshot=JSON.parse(JSON.stringify(data)),store=app.store;
  const job=app.saveQueue.then(()=>store.save(slot,snapshot)).catch(e=>({ok:false,error:e?.message||String(e)}));
  app.saveQueue=job;return job;
}
// salva a partida no espaço atual (sem espaço = não salva; ex.: testes automáticos)
async function saveNow(reason = 'auto') {
  if (!app.session || !app.slot || !app.store || (app.mode==='traveling'&&reason!=='departure')) return null;
  const session = app.session, slot = app.slot;
  let r;
  try { r = await persist(slot, session.serialize()); }
  catch (e) { r = { ok: false, error: e?.message || String(e) }; }
  if (app.session !== session) return r;
  app.lastSave = { at: Date.now(), reason, ok: r.ok, error: r.error };
  if (!r.ok) session.toast('Não foi possível salvar: ' + r.error, 4);
  return r;
}
globalThis.__saveNow = saveNow;
// Gravação antecipada quando o app vai para segundo plano. Encerramento abrupto
// pode interromper qualquer gravação assíncrona; o último commit permanece intacto.
if (globalThis.addEventListener) {
  let hiddenSave = false;
  (document.addEventListener ? document : globalThis).addEventListener('visibilitychange', () => {
    hiddenSave = document.visibilityState === 'hidden';
    if (hiddenSave && app.mode === 'playing' && !app.savingMenu) saveNow('hidden');
  });
  globalThis.addEventListener('pagehide', () => {
    if (!hiddenSave && app.mode === 'playing' && !app.savingMenu) saveNow('pagehide');
  });
}

// clique do mouse na mochila e no mapa (no celular, quem trata é o touchControls); coordenadas lógicas = pixel da tela / escala
const logical = (e) => renderer.uiPoint(e.clientX, e.clientY);
if (canvas.addEventListener) {
  canvas.addEventListener('pointerdown', (e) => { if(app.mode==='traveling'){const [x,y]=logical(e);if(app.travel?.cancelable&&Math.abs(x-renderer.uiWidth/2)<=65&&Math.abs(y-(renderer.uiHeight/2+65))<=14){app.travel.cancelled=true;e.preventDefault();}return;} if (!(app.mode === 'playing' && app.session) || e.pointerType === 'touch') return; const [x, y] = logical(e); if (app.session.mouseDown(x, y)) e.preventDefault(); });
  canvas.addEventListener('pointermove', (e) => { if (!(app.mode === 'playing' && app.session) || e.pointerType === 'touch') return; const [x, y] = logical(e); app.session.mouseMove(x, y); });
}
// roda do mouse: somente rolagem de janelas; nunca altera o zoom do mundo
if (canvas.addEventListener) canvas.addEventListener('wheel', (e) => {
  if (!(app.mode === 'playing' && app.session) || e.ctrlKey || e.metaKey) return;
  const s=app.session; if(s.help.open)return;
  const inv = s.inventory;
  if (app.session.cmd && app.session.cmd.open) { e.preventDefault(); app.session.cmd.scrollBy(e.deltaY > 0 ? 1 : -1); return; }
  if (inv && inv.open) { e.preventDefault(); inv.scrollBy(e.deltaY > 0 ? 1 : -1); return; }         // mochila aberta: a roda rola a grade (não muda o zoom)
  // Fora das listas, a roda não tem ação no jogo.
}, { passive: false });

function update(dt) {
  touch.sync();
  if(app.mode==='traveling'){if(input.wasPressed('Escape')&&app.travel?.cancelable)app.travel.cancelled=true;input.endFrame();return;}
  if (app.mode === 'playing' && app.session && app.blocked) { input.endFrame(); return; }   // retrato: jogo parado até girar
  if (app.mode === 'playing' && app.session) {
    if (app.savingMenu) { input.endFrame(); return; }
    if(app.session.prologue){app.session.update(dt);return;}
    if (input.wasPressed('F2') && app.wantMenu) {
      const resolve = app.wantMenu;
      app.savingMenu = true;
      saveNow('menu').then(r => {
        if (!r || r.ok) { app.wantMenu = null; resolve(); }
      }).finally(() => { app.savingMenu = false; });
      input.endFrame(); return;
    }
    app.session.update(dt);
    if(app.session.travelRequest){const offer=app.session.travelRequest;app.session.travelRequest=null;startTravel(offer);return;}
    app.saveTimer += dt; if (app.saveTimer >= CONFIG.SAVE.AUTOSAVE_SECONDS) { app.saveTimer = 0; saveNow('auto'); }
  }
}

function drawBoot() {
  const { uiCtx: ctx, uiWidth: vw, uiHeight: vh } = renderer;
  renderer.clear('#0e1410'); renderer.clearUi();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#d9a066'; ctx.font = 'bold 22px monospace'; ctx.fillText('PERDIDO', vw / 2, vh / 2 - 34);
  ctx.fillStyle = '#f3e9d8'; ctx.font = '11px monospace'; ctx.fillText(app.status, vw / 2, vh / 2 - 6);
  if (app.mode === 'generating'||app.mode==='traveling') {
    const w = 180, x = Math.round(vw / 2 - w / 2), y = Math.round(vh / 2 + 6);
    ctx.fillStyle = '#2a2018'; ctx.fillRect(x, y, w, 8);
    ctx.fillStyle = '#d9a066'; ctx.fillRect(x, y, Math.round(w * app.progress), 8);
    ctx.fillStyle = '#c8bfae'; ctx.fillText(app.mode==='traveling'?Math.round(app.progress*100)+'% · '+app.travel?.name:Math.round(app.progress*100)+'%',vw/2,y+28);
    if(app.travel?.cancelable){ctx.fillStyle='#30271e';ctx.fillRect(vw/2-65,vh/2+51,130,28);ctx.fillStyle='#e8d8bd';ctx.fillText('Cancelar (Esc)',vw/2,vh/2+68);}
  }
  if (app.error) { ctx.fillStyle = '#ffb4a8'; ctx.fillText(app.error, vw / 2, vh / 2 + 70); }
  ctx.textAlign = 'left';
}
function render() { if (app.mode === 'playing' && app.session) app.session.render(); else drawBoot(); }

// espera um quadro de verdade (para o navegador conseguir pintar a barra de progresso)
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
const copyText = (t) => navigator.clipboard.writeText(t);

async function startTravel(request){
  const origin=app.session,offer=origin&&travelOffer(origin,request?.plan?.to);
  if(app.mode!=='playing'||!offer?.plan||offer.blocked||offer.plan.to!==request?.plan?.to){origin?.toast('Rota indisponível. Aproxime-se da passagem segura.',3);return;}
  if(!app.slot||!app.store){origin.toast('Escolha um espaço salvo para viajar entre regiões.',4);return;}
  const voyage=app.travel={name:offer.name,cancelable:true,cancelled:false};
  app.mode='traveling';app.progress=.03;app.status='Salvando região de origem...';app.error='';input.reset();
  const check=()=>{if(voyage.cancelled)throw Error('Travessia cancelada.');};
  let candidate=null;
  try{
    await nextFrame();
    check();
    const checkpoint=await saveNow('departure');
    if(!checkpoint?.ok)throw Error('Não foi possível gravar a origem: '+(checkpoint?.error||'sem espaço'));
    check();
    const snapshot=JSON.parse(JSON.stringify(origin.serialize()));
    app.progress=.12;app.status='Preparando região vizinha...';
    const staged=await prepareTravel(snapshot,offer,{generate:globalThis.__generateOverride||generateWorld,check,yieldFn:nextFrame,progress:(t,f)=>{app.status=t;app.progress=.12+.65*f;}});
    app.status='Validando chegada e histórico...';app.progress=.80;await nextFrame();check();
    candidate=new Session({world:staged.world,assets:origin.assets,renderer,input,onCopy:copyText,save:staged.save,deferBindings:true});
    const land=staged.mode==='land';
    const arrived=land?!candidate.boat.sailing&&candidate.player.x===staged.arrival.x&&candidate.player.y===staged.arrival.y&&candidate.footFreeOnLand(candidate.player.x,candidate.player.y)&&staged.companions.every(q=>{const a=candidate.companionList().find(a=>a.id===q.id);return a&&a.x===q.x&&a.y===q.y&&candidate.fauna.traversable(a,a.x,a.y)&&candidate.agentPhysics.free(a,a.x,a.y,...a.def.foot,(x,y)=>candidate.fauna.traversable(a,x,y));}):candidate.boat.sailing&&candidate.boat.fits(candidate.boat.x,candidate.boat.y)&&candidate.boat.x===staged.arrival.x&&candidate.boat.y===staged.arrival.y;
    if(!arrived||candidate.regionAtlas.active!==offer.plan.to||candidate.regionAtlas.pendingCatchup)throw Error('Chegada regional não confirmada.');
    const doc=candidate.serialize(),valid=validateSave(doc);if(!valid.ok)throw Error(valid.error);
    if(land){
      const prior=staged.save.boat,recovered=doc.boat;
      if(prior.state!==recovered.state||(['moored','beached'].includes(prior.state)&&(
        prior.state==='moored'&&(prior.x!==recovered.x||prior.y!==recovered.y)||
        prior.wear?.dur!==recovered.wear?.dur||prior.wear?.max!==recovered.wear?.max||
        JSON.stringify(prior.built)!==JSON.stringify(recovered.built)||
        JSON.stringify(prior.cargo)!==JSON.stringify(recovered.cargo))))throw Error('Embarcação local não pôde ser restaurada com segurança.');
    }
    check();voyage.cancelable=false;app.status='Gravando chegada...';app.progress=.94;await nextFrame();
    const committed=await persist(app.slot,doc);
    if(!committed.ok)throw Error('Não foi possível gravar a chegada: '+committed.error);
  }catch(e){
    candidate?.terminal.dispose();candidate?.cmd.dispose();
    app.travel=null;app.mode='playing';app.saveTimer=0;input.reset();
    origin.toast((e?.message||String(e))+' Você continua na região de origem.',6);return;
  }
  origin.terminal.dispose();origin.cmd.dispose();
  candidate.bindControls();candidate.touchMode=touch.enabled;
  app.session=candidate;window.__game=Object.assign(candidate,{app});
  app.lastSave={at:Date.now(),reason:'arrival',ok:true};app.saveTimer=0;app.travel=null;app.progress=1;app.mode='playing';
  candidate.toast((offer.visited?'Você voltou à região ':'Chegou à região ')+offer.name+'! M abre o mapa.',5);
}

async function main() {
  new GameLoop(update, render, CONFIG.MAX_DELTA).start();
  let assets;
  globalThis.__perdidoBoot?.stage("Carregando imagens e recursos…");
  try { assets = await loadAssets({ onProgress: (loaded,total) => {
    globalThis.__perdidoBoot?.progress?.(loaded,total);
  } , onPhase: phase => globalThis.__perdidoBoot?.stage(phase) }); }
  catch (e) { app.error = e.message + ' (rode por um servidor: Live Server ou python -m http.server)'; throw e; }

  globalThis.__perdidoBoot?.stage("Preparando os moradores…");
  await loadNpcProfiles();
  globalThis.__perdidoBoot?.stage("Abrindo os jogos salvos…");
  app.store = await getSaveStore();
  if(globalThis.__perdidoBoot)globalThis.__perdidoBoot.ready();
  else {const panel=document.querySelector?.("#boot-status");if(panel)panel.style.display="none";}
  const auto = globalThis.__autostart;                      // usado pelos testes automatizados
  let choice = auto ? { action: 'new', code: parseCode(auto.code).code, slot: auto.slot || null } : null;
  let firstMenu=true,retryCode=null;
  for (;;) {
    if (!choice) {
      { const de = document.documentElement; if (de && de.classList) de.classList.remove('playing'); } app.mode = 'menu'; app.status = 'Escolha sua aventura...';
      let slots = []; try { slots = await app.store.list(); } catch (e) { app.error = 'Não consegui ler os jogos salvos: ' + e.message; }
      const useHash=firstMenu;firstMenu=false;
      choice = await runMenu({ useHash,retryCode,error: app.error || app.store.error, storageError: app.store.error, slots, onDelete: async (n) => { const r = await app.store.remove(n); return r.ok ? { ok: true, slots: await app.store.list() } : r; },
      onExport: (n) => app.store.load(n),                                         // 0.2.2: exportar o espaço para um arquivo
      onImport: async (n, data) => { const r = await app.store.save(n, data); return r.ok ? { ok: true, slots: await app.store.list() } : r; } }); app.error = '';retryCode=null;
    }
    let code = choice.code, save = null, recovered = false; const slot = choice.slot, choiceChar = choice.character || (auto && auto.character) || null;
    const loading=globalThis.__perdidoBoot;
    if (choice.action === 'load') {
      loading?.loadingStart?.('Lendo o jogo salvo…');
      let r;
      try{r=await app.store.load(slot);}
      catch(e){r={ok:false,error:e?.message||String(e)};}
      if (!r.ok) { loading?.loadingEnd?.();app.error = `Espaço ${slot}: ${r.error}`; choice = null; continue; }
      const pc = parseCode(r.data.code); if (!pc.ok) { loading?.loadingEnd?.();app.error = `Espaço ${slot}: ${pc.error}`; choice = null; continue; }
      code = pc.code; save = r.data; recovered = !!r.recovered;
    }
    choice = null;
    app.mode = 'generating'; app.code = formatCode(code); app.progress = 0; app.status = save ? 'Carregando o jogo salvo...' : 'Gerando mundo...'; app.error = '';
    loading?.loadingStart?.(app.status);
    await nextFrame();
    // Qualquer falha (gerar o mundo OU montar a partida) volta ao menu COM a mensagem: o menu HTML cobre o canvas,
    // então o erro precisa ser mostrado dentro dele.
    let world, session;
    try {
      world = await (globalThis.__generateOverride || generateWorld)(code, { onProgress: (t, f) => { app.status = t; app.progress = f;loading?.loadingProgress?.(t,.05+.85*f); }, yieldFn: nextFrame });
      if (save && worldFingerprint(world) !== save.fingerprint) {
        // A decisão de compatibilidade precisa estar acima do painel.
        loading?.loadingEnd?.();
        if ((await askMismatch(save.code)) === 'new') save = null;
        loading?.loadingStart?.(save?'Restaurando o jogo salvo…':'Preparando a ilha…');
      }
      loading?.loadingProgress?.(save?'Restaurando o jogo salvo…':'Preparando a ilha…',.93);
      await nextFrame();
      session = new Session({ world, assets, renderer, input, onCopy: copyText, save, character: choiceChar, newGameArrival:!save&&(!auto||auto.intro===true), playPrologue:auto?.playPrologue!==false });
      loading?.loadingProgress?.('Pronto!',1);
    } catch (e) { console.error(e); app.error = 'Não foi possível criar este mundo: ' + (e && e.message ? e.message : e); app.mode = 'menu'; retryCode=code; continue; }
    finally { loading?.loadingEnd?.(); }
    { const de = document.documentElement; if (de && de.classList) de.classList.add('playing'); } app.session = session; app.slot = slot; app.saveTimer = 0; session.touchMode = touch.enabled;
    window.__game = Object.assign(app.session, { app });     // acesso para depuração/testes
    writeHashCode(session.regionAtlas.rootCode||world.code);
    app.mode = 'playing';
    if (save && recovered) session.toast('Cópia anterior recuperada. Exporte um backup.', 6);
    if (!save) await saveNow('new');                         // jogo novo: já ocupa o espaço escolhido
    world=null;session=null;save=null; // não reter a região inicial durante a viagem
    await new Promise((resolve) => { app.wantMenu = resolve; });   // espera F2 (que salva antes de voltar)
    if (app.session && app.session.terminal) app.session.terminal.dispose();
    if (app.session && app.session.cmd) app.session.cmd.dispose();
    app.session = null; app.slot = null;
  }
}
main().catch(e=>{console.error(e);globalThis.__perdidoBoot?.fail(e?.message||String(e));});
