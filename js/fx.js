// effects that stay smooth: one pointer listener (rAF-throttled) for spotlight + tilt, IntersectionObserver for reveal
// and for pausing hero animations off-screen. Slow devices / Save-Data / reduced motion get html.fx-lite.
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lite = reduced || navigator.connection?.saveData || (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 2;
if (lite) root.classList.add('fx-lite');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

const SPOT = '.bx, .sc, .tool, .pnl, .promo a, .kpi, .stop, .day';
const TILT = '.bx, .sc, .promo a';

/* pointer: spotlight + tilt for the hovered card only */
let ev = null, raf = 0, lastCard = null;
function frame() {
  raf = 0; if (!ev) return;
  const t = ev.target instanceof Element ? ev.target : null;
  const hero = t?.closest('.hero');
  if (hero) { const s = hero.querySelector('.spot'), r = hero.getBoundingClientRect(); if (s) s.style.transform = `translate3d(${ev.clientX - r.left}px, ${ev.clientY - r.top}px, 0)`; }
  const card = t?.closest(SPOT);
  if (lastCard && lastCard !== card) { lastCard.style.removeProperty('--rx'); lastCard.style.removeProperty('--ry'); }
  lastCard = card;
  if (!card) return;
  if (!card.classList.contains('fxs')) { card.classList.add('fxs'); const g = document.createElement('span'); g.className = 'fx-glow'; card.prepend(g); }
  const r = card.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
  card.style.setProperty('--mx', x + 'px'); card.style.setProperty('--my', y + 'px');
  if (card.matches(TILT)) { card.style.setProperty('--ry', ((x / r.width - .5) * 5).toFixed(2) + 'deg'); card.style.setProperty('--rx', ((.5 - y / r.height) * 5).toFixed(2) + 'deg'); }
}
if (finePointer && !lite) {
  document.addEventListener('pointermove', e => { ev = e; if (!raf) raf = requestAnimationFrame(frame); }, { passive: true });
  document.addEventListener('pointerleave', () => { if (lastCard) { lastCard.style.removeProperty('--rx'); lastCard.style.removeProperty('--ry'); lastCard = null; } });
}

/* reveal on scroll (one-shot) */
const io = 'IntersectionObserver' in window && !lite ? new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
}), { rootMargin: '0px 0px -8% 0px', threshold: .08 }) : null;

// hero animations only run while the hero is on screen
const heroIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('paused', !e.isIntersecting))) : null;

export function fxPage(main) {
  // hero atmosphere
  const hero = main.querySelector('.hero');
  if (hero && !hero.querySelector('.aurora')) {
    hero.insertAdjacentHTML('afterbegin', '<div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div><span class="spot" aria-hidden="true"></span>');
    const L = document.createElement('div'); L.className = 'lights'; L.setAttribute('aria-hidden', 'true');
    let s = 7; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 26; i++) { const b = document.createElement('b'); b.style.left = (rnd() * 100).toFixed(1) + '%'; b.style.bottom = (4 + rnd() * 34).toFixed(1) + '%'; b.style.animationDelay = (rnd() * 6).toFixed(2) + 's'; b.style.animationDuration = (4 + rnd() * 5).toFixed(2) + 's'; L.append(b); }
    hero.querySelector('.sky-bg')?.after(L);
    heroIO?.observe(hero);
  }
  if (finePointer) main.querySelectorAll(TILT).forEach(c => c.classList.add('tilt'));
  if (!io) return;
  // reveal sections and card grids below the fold
  const vh = innerHeight;
  const groups = [...main.querySelectorAll('.sec, .bento, .shortcuts, .promo, .tools, .cats')];
  groups.forEach(g => {
    const kids = g.matches('.sec') ? [g] : [...g.children].slice(0, 24);
    kids.forEach((k, i) => {
      if (k.getBoundingClientRect().top < vh * .92) return;   // already visible: no flash
      k.classList.add('rv'); if (!g.matches('.sec')) k.style.setProperty('--d', (i % 4) * 0.07 + 's');
      io.observe(k);
    });
  });
}

/* numbers on the home pulse card roll in once */
export function rollNumbers(scope) {
  if (lite) return;
  scope.querySelectorAll('.mini .px, .day-now .clk').forEach((n, i) => { n.classList.add('roll'); n.style.animationDelay = (i * 0.06) + 's'; });
}
