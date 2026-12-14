import { ITEMS } from '../data/items.js';
import { TouchState, actLabel } from './touchState.js';

// Camada DOM dos controles de toque (só no navegador). Monta-se apenas se houver matchMedia + document.body:
// o harness sem navegador não tem nenhum dos dois, então os testes antigos não mudam.
// Ativa em aparelhos com toque, ou forçado com #touch / ?touch=1 na URL (para testar no PC).
const SVG = {
  bag: '<svg viewBox="0 0 24 24"><path d="M8 7V5a4 4 0 0 1 8 0v2"/><rect x="4" y="7" width="16" height="14" rx="3"/><path d="M9 13h6"/></svg>',
  map: '<svg viewBox="0 0 24 24"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  tab: '<svg viewBox="0 0 24 24"><path d="M4 8h14l-4-4M20 16H6l4 4"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M11 8v6M8 11h6M16 16l4 4"/></svg>',
  minus: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M8 11h6M16 16l4 4"/></svg>',
};

export function touchWanted() {
  const g = globalThis;
  if (!g.matchMedia || !g.document || !g.document.body) return false;
  const loc = g.location || {}, forced = /(^|[#&?])touch(=1)?($|&)/.test((loc.hash || '') + (loc.search || ''));
  return forced || 'ontouchstart' in g || (g.navigator && g.navigator.maxTouchPoints > 0);
}

export class TouchControls {
  constructor(input, renderer, app) {
    this.input = input; this.renderer = renderer; this.app = app; this.state = new TouchState(input);
    this.enabled = touchWanted(); this.root = null; this.label = null; this.visible = null;
    if (!this.enabled) return;
    document.documentElement.classList.add('touch');
    this.build(); this.watchOrientation(); this.hookPlay();
  }
  btn(cls, html, title) { const b = document.createElement('button'); b.type = 'button'; b.className = 'tc-btn ' + cls; b.innerHTML = html; b.title = title; b.setAttribute('aria-label', title); return b; }
  // toque com captura: o dedo pode escorregar para fora do botão sem soltar a ação
  bindHold(el, down, up) {
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* ok */ } el.classList.add('on'); down(e); });
    const end = (e) => { el.classList.remove('on'); up(e); };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', end);
  }
  bindTap(el, code) { el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.classList.add('on'); this.state.tap(typeof code === 'function' ? code() : code); });
    const off = () => el.classList.remove('on'); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); }
  build() {
    const root = this.root = document.createElement('div'); root.id = 'touch-controls'; root.hidden = true;
    root.addEventListener('contextmenu', (e) => e.preventDefault());
    // analógico (esquerda)
    const base = this.base = document.createElement('div'); base.className = 'tc-stick'; const knob = document.createElement('div'); knob.className = 'tc-knob'; base.appendChild(knob);
    let cx = 0, cy = 0, R = 1, pid = null;
    const move = (e) => { let dx = e.clientX - cx, dy = e.clientY - cy; const m = Math.hypot(dx, dy);
      if (m > R) { dx = dx / m * R; dy = dy / m * R; } knob.style.transform = `translate(${dx}px, ${dy}px)`; this.state.setStick(dx, dy, R); };
    base.addEventListener('pointerdown', (e) => { e.preventDefault(); pid = e.pointerId; try { base.setPointerCapture(pid); } catch { /* ok */ }
      const r = base.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; R = r.width / 2; base.classList.add('on'); move(e); });
    base.addEventListener('pointermove', (e) => { if (e.pointerId === pid) move(e); });
    const end = (e) => { if (e.pointerId !== pid) return; pid = null; knob.style.transform = ''; base.classList.remove('on'); this.state.releaseStick(); };
    base.addEventListener('pointerup', end); base.addEventListener('pointercancel', end); base.addEventListener('lostpointercapture', end);
    // AGIR (direita)
    const act = this.act = this.btn('tc-act', '<b>AGIR</b><span></span>', 'Agir (E)'); this.label = act.querySelector('span');
    this.bindHold(act, () => { const s = this.app.session; if (s && s.secretAct && s.secretAct()) return; this.state.actDown(); }, () => this.state.actUp());   // com o código quase completo, o AGIR é do código (não age no jogo)
    const stance=this.stance=this.btn('tc-stance','<b>FURTIVO</b><span>Em pé</span>','Alternar postura furtiva (C)');
    this.bindTap(stance,'KeyC');
    const hand=this.hand=this.btn('tc-hand','<b><img hidden alt=>MÃO</b><span>Automática</span><small hidden></small>','Escolher item na mão (H)');
    this.bindTap(hand,'KeyH');
    const rest=this.rest=this.btn('tc-rest','<b>DESCANSAR</b>','Descansar à sombra (R)');rest.hidden=true;this.bindTap(rest,'KeyR');
    // atalhos (canto superior direito, abaixo do relógio)
    const bar = this.bar = document.createElement('div'); bar.className = 'tc-bar';
    const help = this.btn('tc-help', '<b>?</b>', 'Controles e atalhos (F4)');
    const bag = this.btn('', SVG.bag, 'Mochila (I)'), map = this.btn('', SVG.map, 'Mapa (M)'), menu = this.btn('', SVG.menu, 'Salvar e menu (F2)');
    const tab = this.tabBtn = this.btn('tc-tab', SVG.tab, 'Trocar aba (Tab)'), zin = this.zin = this.btn('', SVG.plus, 'Aproximar'), zout = this.zout = this.btn('', SVG.minus, 'Afastar');
    this.bindTap(bag, 'KeyI'); this.bindTap(map, 'KeyM'); this.bindTap(help, 'F4'); this.bindTap(menu, 'F2'); this.bindTap(tab, 'Tab'); this.bindTap(zin, 'Equal'); this.bindTap(zout, 'Minus');
    const pets=this.pets=this.btn('','<b>🐾</b>','Companheiros (P)');this.bindTap(pets,'KeyP');pets.hidden=true;
    [bag, tab, map, zin, zout, help, pets, menu].forEach(b => bar.appendChild(b));
    root.append(base, act, stance, hand, rest, bar); document.body.appendChild(root);
    // toque direto no canvas: inventário (abas, slots, receitas, Fabricar, X), diálogo (avança) e mapa (fecha)
    this.bindCanvasTouch(document.getElementById('game'));
  }
  bindCanvasTouch(cv) {
    if (cv) {
      let hold = null;
      const cancel = () => { if (hold) clearTimeout(hold.timer); hold = null; };
      const ready = s => this.app.mode === 'playing' && this.app.session === s && !this.app.blocked &&
        !s.prologue && !s.help?.open && !s.cmd.open && !s.inventory.open && !s.overview.open && !s.menu.open && !s.dialog.isOpen && !s.placing && !s.terminal.open;
      cv.addEventListener('pointerdown', (e) => {
        const s = this.app.session; if (this.app.mode !== 'playing' || !s || this.app.blocked) return;
        const [x,y] = this.renderer.uiPoint(e.clientX, e.clientY);
        cancel();
        const clock = s.hudHits?.clock;
        if (ready(s) && clock && x >= clock.x && x < clock.x + clock.w && y >= clock.y && y < clock.y + clock.h) {
          // Caminho alternativo escondido: manter o relógio pressionado por 1,5 s.
          hold = { id: e.pointerId, x: e.clientX, y: e.clientY, timer: setTimeout(() => {
            hold = null; if (ready(s)) { this.state.releaseAll(); s.openCommands(); }
          }, 1500) };
          try { cv.setPointerCapture(e.pointerId); } catch { /* ok */ }
        }
        if (s.tapAt(x, y)) e.preventDefault();
      });
      cv.addEventListener('pointermove', e => { if (hold && e.pointerId === hold.id && Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>12) cancel(); });
      for (const type of ['pointerup','pointercancel','lostpointercapture']) cv.addEventListener(type, e => { if (hold && e.pointerId === hold.id) cancel(); });
      globalThis.addEventListener('blur', cancel);
    }
  }
  portrait() { return !!(globalThis.matchMedia && globalThis.matchMedia('(orientation: portrait)').matches); }
  watchOrientation() {
    const g = globalThis, refit = () => { this.app.blocked = this.portrait(); if (this.app.blocked) this.state.releaseAll(); this.renderer.fit(); };
    try { g.matchMedia('(orientation: portrait)').addEventListener('change', refit); } catch { /* navegador antigo */ }
    if (g.visualViewport) g.visualViewport.addEventListener('resize', () => this.renderer.fit());
    g.addEventListener('orientationchange', () => setTimeout(refit, 150));
    g.addEventListener('blur', () => this.state.releaseAll());
    g.addEventListener('pageshow', refit);
    g.document.addEventListener('visibilitychange',()=>{if(g.document.visibilityState==='visible')refit();else this.state.releaseAll();});
    refit();
  }
  // Jogar: tela cheia + trava em paisagem (Android/Chrome; no iOS o aviso de girar cuida disso)
  hookPlay() {
    const b = document.getElementById('btn-play'); if (!b || b === document.getElementById('game')) return;
    // Tela cheia e orientação somente após ação do jogador, inclusive Continuar.
    const fullscreen = async () => {
      try { const el = document.documentElement; if (!document.fullscreenElement && el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' }); } catch { /* ok */ }
      try { if (globalThis.screen?.orientation?.lock) await globalThis.screen.orientation.lock('landscape'); } catch { /* ok */ }
      this.renderer.fit();
    };
    b.addEventListener('click', fullscreen, true);
    document.getElementById('slots')?.addEventListener('click',e=>{if(e.target.closest?.('[data-action="continue"]'))fullscreen();},true);
  }
  // chamado a cada quadro pelo main.js
  sync() {
    if (!this.enabled) return;
    const app = this.app, s = app.session, show = app.mode === 'playing' && !!s && !app.blocked && !s.prologue && !s.help?.open && !s.dialog?.branching;
    if (show !== this.visible) { this.visible = show; this.root.hidden = !show; if (!show) this.state.releaseAll(); }
    if (!show) return;
    const cb = s.hudHits && s.hudHits.clockBottom, top = cb ? Math.round(cb * (this.renderer.uiScale || 1)) + 6 : 48; if (top !== this._barTop) { this._barTop = top; this.bar.style.top = top + 'px'; }   // abaixo do relógio (que fica maior no toque)
    const l = actLabel(s); if (l !== this._l) { this._l = l; this.label.textContent = l; }
    const inv = !!(s.inventory && s.inventory.open); if (inv !== this._inv) { this._inv = inv; this.tabBtn.hidden = !inv; }
    const win = inv || !!(s.cmd && s.cmd.open); if (win !== this._win) { this._win = win; this.base.style.visibility = win ? 'hidden' : ''; this.act.style.visibility = win ? 'hidden' : ''; for (const b of this.bar.children) if (b !== this.tabBtn) b.style.visibility = win ? 'hidden' : ''; if (win) this.state.releaseAll(); }   // janela aberta: some o joystick, o AGIR e os botões (só o Tab fica)
    const posture=s.player?.posture||'stand';
    if(posture!==this._posture){this._posture=posture;this.stance.querySelector('span').textContent=s.player?.postureProfile?.label||'Em pé';this.stance.classList.toggle('active',posture!=='stand');this.stance.setAttribute('aria-pressed',String(posture!=='stand'));}
    this.stance.hidden=win||!!(s.overview?.open||s.dialog?.isOpen||s.menu?.open||s.placing||s.sleeping||s.fishing||s.task||s.wreck||s.boat?.sailing||s.player?.wading||s.player?.swimming||s.player?.inWater);
    const hi=s.handInfo?.()||{label:'Automática',count:0},hl=hi.label+(hi.key?' ×'+hi.count:'');
    if(hl!==this._handLabel){this._handLabel=hl;this.hand.querySelector('span').textContent=hi.label;
      const count=this.hand.querySelector('small'),icon=this.hand.querySelector('img');
      count.hidden=!hi.key;count.textContent=hi.key?'×'+hi.count:'';
      icon.hidden=!hi.key;if(hi.key&&ITEMS[hi.key]?.icon)icon.src=ITEMS[hi.key].icon;else icon.removeAttribute('src');
      this.hand.title='Mão: '+hl;this.hand.setAttribute('aria-label','Mão: '+hl);this.hand.classList.toggle('active',!!hi.key);}
    this.pets.hidden=win||!s.companionList?.().length;
    this.hand.hidden=win||!s.handCanOpen?.()||!!s.menu?.open;
    this.rest.hidden=win||!!s.restBlocked?.()||!(s.isResting||s.canRest?.());
    const rl=s.isResting?'LEVANTAR':'DESCANSAR';if(this._restLabel!==rl){this._restLabel=rl;this.rest.querySelector('b').textContent=rl;this.rest.setAttribute('aria-label',rl);}
    const zi = this.renderer.canZoomIn(), zo = this.renderer.canZoomOut();
    if (zi !== this._zi) { this._zi = zi; this.zin.hidden = !zi; } if (zo !== this._zo) { this._zo = zo; this.zout.hidden = !zo; }
  }
}
