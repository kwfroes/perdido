import { CONFIG } from '../core/config.js';

// Dois planos pixel-art independentes: mundo (zoom inteiro) e interface (escala automática da janela).
const STORE = 'perdido.zoom';
function loadStep() { try { const v = parseInt(localStorage.getItem(STORE), 10); return Number.isFinite(v) ? v : 0; } catch { return 0; } }
function saveStep(v) { try { localStorage.setItem(STORE, String(v)); } catch { /* ignora */ } }

export class Renderer {
  constructor(canvas, uiCanvas = null) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    // O plano transparente fica acima do mundo e não intercepta mouse/toque.
    this.uiCanvas = uiCanvas;
    this.uiCtx = uiCanvas ? uiCanvas.getContext('2d') : this.ctx;
    this.width = 0; this.height = 0; this.scale = 1; this.autoScale = 1; this.minScale = 1; this.maxScale = CONFIG.ZOOM_MAX_FLOOR;
    this.uiWidth = 0; this.uiHeight = 0; this.uiScale = 1;
    this.zoomStep = loadStep();  // 0 = automático; negativo = aproxima além do padrão
    this.onZoom = null; this.onResize = null;
    window.addEventListener('resize', () => this.fit());
    this.fit();
  }
  fit() {
    const w = window.innerWidth, h = window.innerHeight;
    if(!(w>0&&h>0))return; // janela Android temporariamente sem tamanho durante a abertura/retomada
    const auto = Math.max(1, Math.round(h / CONFIG.REF_HEIGHT));
    const minS = CONFIG.ZOOM_MIN_SCALE, maxS = Math.max(CONFIG.ZOOM_MAX_FLOOR, auto);
    const s = Math.max(minS, Math.min(maxS, auto - this.zoomStep));
    this.autoScale = auto; this.minScale = minS; this.maxScale = maxS; this.scale = s;
    this.width = Math.ceil(w / s); this.height = Math.ceil(h / s);
    this.uiScale = auto; this.uiWidth = Math.ceil(w / auto); this.uiHeight = Math.ceil(h / auto);
    const resize = (cv, ctx, cw, ch, k) => {
      if (cv.width !== cw) cv.width = cw;
      if (cv.height !== ch) cv.height = ch;
      cv.style.width = `${cw * k}px`; cv.style.height = `${ch * k}px`;
      ctx.imageSmoothingEnabled = false;
    };
    resize(this.canvas, this.ctx, this.width, this.height, s);
    if (this.uiCanvas) resize(this.uiCanvas, this.uiCtx, this.uiWidth, this.uiHeight, auto);
    if (this.onResize) this.onResize();
  }
  canZoomOut() { return this.scale > this.minScale; }
  canZoomIn() { return this.scale < this.maxScale; }
  zoom(dir) {
    const prev = this.scale;
    if (dir > 0 && !this.canZoomOut()) return false;
    if (dir < 0 && !this.canZoomIn()) return false;
    this.zoomStep = this.autoScale - (prev + (dir > 0 ? -1 : 1));
    this.fit(); saveStep(this.zoomStep);
    if (this.scale !== prev && this.onZoom) this.onZoom(this.scale);
    return this.scale !== prev;
  }
  // Clique/toque sempre no sistema de coordenadas do HUD, não no zoom do mundo.
  uiPoint(clientX, clientY) {
    const cv = this.uiCanvas || this.canvas, r = cv.getBoundingClientRect();
    return [(clientX - r.left) * this.uiWidth / r.width, (clientY - r.top) * this.uiHeight / r.height];
  }
  worldToUi(x, y, camX, camY) {
    const k = this.scale / this.uiScale;
    return [(x - camX) * k, (y - camY) * k];
  }
  clearUi() { if (this.uiCanvas) this.uiCtx.clearRect(0, 0, this.uiWidth, this.uiHeight); }
  clear(color = '#000') {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }
}
