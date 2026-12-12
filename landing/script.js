const toggle = document.getElementById('nav-toggle');
const nav = document.getElementById('main-nav');
if (toggle && nav) {
  document.documentElement.classList.add('enhanced');
  const setOpen = open => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };
  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); toggle.focus(); }
  });
  document.addEventListener('click', e => {
    if (nav.classList.contains('open') && !nav.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
  });
  window.matchMedia('(min-width: 901px)').addEventListener?.('change', () => setOpen(false));
}
const copy = document.getElementById('btn-copy-seed');
const seed = document.getElementById('seed-preview');
const feedback = document.getElementById('copy-feedback');
if (copy && seed && feedback) {
  copy.addEventListener('click', async () => {
    const code = seed.textContent.trim();
    try {
      await navigator.clipboard.writeText(code);
      feedback.textContent = 'Código copiado!';
    } catch {
      feedback.textContent = 'Selecione o código acima para copiar.';
      const range = document.createRange(); range.selectNodeContents(seed);
      const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
    }
  });
}
