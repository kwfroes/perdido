// Testes do motor sem navegador e sem dependências:  node tests/engine.test.mjs
// - ObjectIndex: o que ele devolve é EXATAMENTE o que uma busca por força bruta devolve (inclui as árvores mais altas)
// - Renderer: níveis de zoom por tamanho de tela, limites e persistência
import { OBJECT_DEFS } from '../js/data/objects.js';
import { ObjectIndex, MAX_SPRITE_H } from '../js/engine/objectIndex.js';
import { WorldObject } from '../js/entities/worldObject.js';
import { mulberry32 } from '../js/world/noise.js';

const results = []; let failures = 0;
const check = (name, cond, detail = '') => { results.push(cond); if (!cond) { failures++; console.log(`  FALHA | ${name} | ${detail}`); } };

// ---------------- ObjectIndex ----------------
console.log('ObjectIndex');
const types = Object.keys(OBJECT_DEFS), tallest = Math.max(...types.map(t => OBJECT_DEFS[t].sprite[1]));
check(`MAX_SPRITE_H = maior sprite das definições (${MAX_SPRITE_H} px)`, MAX_SPRITE_H === tallest && tallest > 120, `${MAX_SPRITE_H} x ${tallest}`);
const rng = mulberry32(12345), objs = [];
for (let i = 0; i < 6000; i++) {
  const t = types[Math.floor(rng() * types.length)], [w, h] = OBJECT_DEFS[t].sprite;
  objs.push(new WorldObject(t, Math.round(rng() * 4000), Math.round(rng() * 4000), { width: w, height: h }, false));
}
objs.sort((a, b) => a.sortY - b.sortY || a.x - b.x);
const good = new ObjectIndex(objs), old = new ObjectIndex(objs, 120);       // old = o limite fixo de antes (bug)
const brute = (x0, y0, x1, y1) => objs.filter(o => { const b = o.bounds; return b.x < x1 && b.x + b.w > x0 && b.y < y1 && b.y + b.h > y0; });
let mismatch = 0, oldMissed = 0, orderBad = 0, windows = 0, out = [];
for (let n = 0; n < 400; n++) {
  const vw = 300 + Math.floor(rng() * 900), vh = 200 + Math.floor(rng() * 600), x0 = Math.floor(rng() * 3500), y0 = Math.floor(rng() * 3500);
  const exp = brute(x0, y0, x0 + vw, y0 + vh), got = good.visible(x0, y0, x0 + vw, y0 + vh, out).slice(), o2 = old.visible(x0, y0, x0 + vw, y0 + vh, []);
  windows++;
  if (exp.length !== got.length || exp.some(o => !got.includes(o))) mismatch++;
  for (let i = 1; i < got.length; i++) if (got[i - 1].sortY > got[i].sortY) { orderBad++; break; }
  if (o2.length < exp.length) oldMissed++;
}
check(`índice == força bruta em ${windows} janelas aleatórias (6000 objetos, sprites até ${tallest} px)`, mismatch === 0, `${mismatch} diferentes`);
check('o resultado vem em ordem crescente de y (Y-sort sem reordenar)', orderBad === 0);
check(`controle negativo: o limite antigo (120 px) PERDIA objetos em ${oldMissed} das ${windows} janelas`, oldMissed > 0);
{ // caso concreto: árvore velha com a base 150 px abaixo da janela e a copa dentro dela
  const g = OBJECT_DEFS.tree_giant, [w, h] = g.sprite, t = new WorldObject('tree_giant', 500, 1000 + 150, { width: w, height: h }, false);
  const idx = new ObjectIndex([t]), vis = idx.visible(400, 800, 640, 1000, []);       // janela até y=1000; copa vai de y=1150-156=994 a 1150
  check('árvore velha (156 px) com a base 150 px abaixo da janela aparece (copa visível)', vis.length === 1 && new ObjectIndex([t], 120).visible(400, 800, 640, 1000, []).length === 0);
}

// ---------------- Renderer / zoom ----------------
console.log('Renderer (zoom)');
const store = {}; globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
const listeners = {}; globalThis.window = globalThis; globalThis.addEventListener = (t, f) => (listeners[t] ||= []).push(f);
const { Renderer } = await import('../js/engine/renderer.js');
const mkCanvas = () => ({ style: {}, getContext: () => ({ imageSmoothingEnabled: true, fillRect() {}, clearRect(){}, fillStyle: '' }), width: 0, height: 0 });
const rendererFor = (w, h) => { globalThis.innerWidth = w; globalThis.innerHeight = h; return new Renderer(mkCanvas(),mkCanvas()); };
const table = [[1366, 650, 2, 1], [1536, 730, 2, 1], [1920, 950, 3, 1], [1920, 1080, 3, 1], [2560, 1300, 4, 1], [2560, 1440, 4, 1], [3840, 2000, 6, 1], [800, 360, 1, 1]];   // largura, altura, auto, mínimo
for (const [w, h, auto, min] of table) {
  store['perdido.zoom'] = '0'; const r = rendererFor(w, h), max=Math.max(3,auto), ui=[r.uiWidth,r.uiHeight,r.uiScale,r.uiCanvas.style.width,r.uiCanvas.style.height].join();
  check(`janela ${w}x${h}: escala automática ${auto}x e mínima ${min}x`, r.scale === auto && r.autoScale === auto && r.minScale === min, `${r.scale}/${r.autoScale}/${r.minScale}`);
  let steps = 0; while (r.zoom(+1)) steps++;
  check(`janela ${w}x${h}: afastar ${steps} nível(is) até ${min}x e para`, r.scale === min && !r.zoom(+1), `${r.scale}`);
  let back = 0; while (r.zoom(-1)) back++;
  check(`janela ${w}x${h}: aproximar vai até ${max}x e para`, r.scale === max && back === max-min && !r.zoom(-1));
  check('HUD não muda de tamanho durante o zoom', ui === [r.uiWidth,r.uiHeight,r.uiScale,r.uiCanvas.style.width,r.uiCanvas.style.height].join());
  check(`janela ${w}x${h}: a vista cobre a janela inteira (${r.width}x${r.height} x${r.scale})`, r.width * r.scale >= w && r.height * r.scale >= h && (r.width - 1) * r.scale < w);
}
{ // callback e persistência
  store['perdido.zoom'] = '0'; const r = rendererFor(1920, 1080); let called = 0; r.onZoom = () => called++;
  r.zoom(+1); check('onZoom é chamado quando o zoom muda e não quando bate no limite', called === 1 && (r.zoom(+1), r.zoom(+1), called === 2));
  check('o nível de zoom fica guardado (localStorage)', store['perdido.zoom'] === '2', store['perdido.zoom']);
  const r2 = rendererFor(1920, 1080); check('ao reabrir, o zoom guardado é aplicado', r2.scale === 1, String(r2.scale));
  store['perdido.zoom'] = '5'; const r3 = rendererFor(1920, 1080); check('valor guardado maior que o permitido é limitado', r3.scale === 1);
  check('passo antigo limitado: + volta a 2x imediatamente', r3.zoom(-1) && r3.scale === 2);
  store['perdido.zoom'] = 'lixo'; const r4 = rendererFor(1920, 1080); check('valor guardado inválido é ignorado', r4.scale === 3);
  store['perdido.zoom'] = '0'; const r6=rendererFor(1366,650); check('3x funciona mesmo com automático 2x',r6.zoom(-1)&&r6.scale===3&&r6.uiScale===2);
  check('3x acima do automático persiste',rendererFor(1366,650).scale===3);
  r6.uiCanvas.getBoundingClientRect=()=>({left:10,top:20,width:r6.uiWidth*2,height:r6.uiHeight*2});
  check('conversão de clique usa UI e não mundo',r6.uiPoint(110,120).join() === '50,50');
  check('projeção mundo->UI usa razão das escalas',r6.worldToUi(112,124,100,100).join() === '18,36');
  // redimensionar a janela mantém o zoom relativo válido
  store['perdido.zoom'] = '1'; const r5 = rendererFor(1920, 1080); globalThis.innerWidth = 1366; globalThis.innerHeight = 650; listeners.resize.forEach(f => f());
  check('janela encolhe para tela pequena: escala ajusta sem passar do limite', r5.scale === 1 && r5.minScale === 1);
}
{ const { Input } = await import('../js/core/input.js'); const input = new Input();
  const emit = (type, data) => { let prevented = false; for (const fn of listeners[type]) fn({ preventDefault: () => { prevented = true; }, ...data }); return prevented; };
  check('ABNT/layout: + reconhecido pelo caractere', emit('keydown', { code: 'IntlRo', key: '+', shiftKey: true }) && input.wasPressed('Equal'));
  emit('keyup', { code: 'IntlRo', key: '=' }); check('soltar Shift antes de + não prende a tecla', !input.isDown('Equal'));
  input.endFrame(); check('Ctrl + fica reservado ao navegador', !emit('keydown', { code: 'Equal', key: '+', ctrlKey: true }) && !input.wasPressed('Equal'));
  check('teclado numérico reconhecido', emit('keydown', { code: 'NumpadSubtract', key: '-' }) && input.wasPressed('NumpadSubtract'));
  input.reset(); check('interrogação abre ajuda em qualquer layout',emit('keydown',{code:'IntlRo',key:'?',shiftKey:true})&&input.wasPressed('HelpQuestion'));
  emit('keyup',{code:'IntlRo',key:'/'}); check('soltar Shift antes da interrogação libera a tecla',!input.isDown('HelpQuestion'));
  input.reset(); check('Alt+F4 permanece reservado ao sistema',!emit('keydown',{code:'F4',key:'F4',altKey:true})&&!input.wasPressed('F4'));
  input.reset(); check('não intercepta digitação', !emit('keydown', { code: 'Minus', key: '-', target: { tagName: 'INPUT' } }) && !input.wasPressed('Minus'));
}
// Eventos de ponteiro reais (interface DOM simulada); relógio com captura e tempo controlado.
{ const { TouchControls } = await import('../js/ui/touchControls.js');
  const events = {}, timers = new Map(); let id = 0, opened = 0;
  const origSet = globalThis.setTimeout, origClear = globalThis.clearTimeout;
  globalThis.setTimeout = f => { timers.set(++id,f); return id; }; globalThis.clearTimeout = n => timers.delete(n);
  try {
    const s = { cmd: {open:false}, inventory:{open:false}, overview:{open:false}, menu:{open:false}, dialog:{isOpen:false}, terminal:{open:false},
      hudHits:{clock:{x:20,y:5,w:100,h:20}}, tapAt:()=>true, openCommands:()=>{opened++;} };
    const tc = Object.create(TouchControls.prototype); tc.app={mode:'playing',session:s}; tc.state={releaseAll(){}}; tc.renderer={uiPoint:(x,y)=>[x/2,y/2]};
    tc.bindCanvasTouch({width:200,height:100,getBoundingClientRect:()=>({left:0,top:0,width:400,height:200}),addEventListener:(t,f)=>events[t]=f,setPointerCapture(){}});
    const event=(t,x=100,y=20)=>events[t]({pointerId:1,clientX:x,clientY:y,preventDefault(){}});
    const tick=()=>{for(const [n,f] of [...timers]){timers.delete(n);f();}};
    event('pointerdown');event('pointerup');tick();check('um toque curto no relógio não abre comandos',opened===0);
    event('pointerdown');event('pointermove',130);tick();check('arrastar o dedo cancela o acesso',opened===0);
    event('pointerdown');event('pointercancel');tick();check('cancelar o ponteiro não abre comandos',opened===0);
    event('pointerdown');tick();check('manter o relógio pressionado abre comandos uma vez',opened===1);
    s.inventory.open=true;event('pointerdown');tick();check('atalho longo não ativa com mochila aberta',opened===1);
  } finally { globalThis.setTimeout=origSet; globalThis.clearTimeout=origClear; }
}
// Formulário de comando: visibilidade, envio nativo e fechamento.
{ const { CommandPanel } = await import('../js/ui/commandPanel.js');
  const prev = globalThis.document;
  function elem(){return {events:{},value:'',hidden:false,append(...children){this.children=children;},appendChild(child){child.parentNode=this;this.child=child;},removeChild(child){this.child=null;child.parentNode=null;},setAttribute(){},addEventListener(t,f){this.events[t]=f;},focus(){this.events.focus?.();},blur(){this.events.blur?.();}};}
  const body = elem(); globalThis.document={body,createElement:elem}; let ran='';
  try { const panel=new CommandPanel({terminal:{run(t){ran=t;return 'ok';}},toast(){},input:{reset(){}}});
    panel.show(); check('entrada nativa só aparece ao tocar na linha',panel.form.hidden);
    panel.focusInput(); check('entrada visível recebe foco',!panel.form.hidden && panel.focused);
    panel.el.value='manha';panel.el.events.input();panel.form.events.submit({preventDefault(){}});
    check('Enviar executa e oculta a entrada',ran==='manha' && panel.form.hidden && !panel.focused);
    panel.focusInput();panel.close();check('fechar painel fecha a entrada',!panel.open && panel.form.hidden);
    panel.dispose();check('descartar sessão remove formulário',!body.child);
  } finally {globalThis.document=prev;}
}
console.log(`\n${results.filter(Boolean).length} de ${results.length} verificações passaram${failures ? ` | ${failures} FALHAS` : ''}.`);
process.exit(failures ? 1 : 0);
