// Teclado. Guarda teclas pressionadas por "code" (independe do layout).
export class Input {
  constructor() {
    this.down = new Set();
    this.pressed = new Set(); // true só no quadro em que a tecla foi apertada
    const typing = (e) => e.target && /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.target.tagName || '');   // não rouba teclas do menu
    const active = new Map();
    const zoomCode = e => e.code === 'NumpadAdd' || e.code === 'NumpadSubtract' ? e.code :
      e.key === '?' ? 'HelpQuestion' : e.key === '+' || e.key === '=' ? 'Equal' : e.key === '-' ? 'Minus' : e.code;
    window.addEventListener('keydown', (e) => {
      if (typing(e) || e.target?.isContentEditable || e.ctrlKey || e.metaKey || e.altKey) return;
      const code = active.get(e.code) || zoomCode(e);
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','F2','F3','F4','HelpQuestion','Tab','Equal','Minus','NumpadAdd','NumpadSubtract'].includes(code)) e.preventDefault();
      if (e.repeat && !this.down.has(code)) return; // não reativa tecla que foi limpa ao abrir uma janela
      active.set(e.code, code); this.press(code);
    });
    window.addEventListener('keyup', (e) => {
      const code = active.get(e.code); if (code) this.release(code); active.delete(e.code);
    });
    this.reset = () => { this.down.clear(); this.pressed.clear(); active.clear(); };
    window.addEventListener('blur', this.reset); // evita tecla "presa"
  }
  // entrada virtual (controles de toque): mesmo caminho do teclado, sem duplicar regras
  press(code) { if (!this.down.has(code)) this.pressed.add(code); this.down.add(code); }
  release(code) { this.down.delete(code); }
  isDown(code) { return this.down.has(code); }
  wasPressed(code) { return this.pressed.has(code); }
  endFrame() { this.pressed.clear(); }
}
