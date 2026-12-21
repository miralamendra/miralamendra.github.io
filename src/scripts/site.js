/* On every page: tiles that settle in, labels that resolve, smooth wheel scrolling on project pages. */
import { swap, still } from './type.js';

const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

if (!still) document.querySelectorAll('.rows dt').forEach((e, i) => setTimeout(() => swap(e), 520 + i * 80));

/* Tiles */
const tiles = document.querySelectorAll('.tile:not(.hero)');
const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); const i = e.target.querySelector(':scope > img, :scope > picture > img'); i && !i.complete ? i.addEventListener('load', () => e.target.classList.add('seen'), { once: true }) : 0; i && !i.complete ? setTimeout(() => e.target.classList.add('seen'), 1500) : e.target.classList.add('seen'); } }, { rootMargin: '0px 0px -6% 0px' });
tiles.forEach((t) => io.observe(t));

/* The menu steps aside on the way down and returns on the way up */
const body = document.body;
if (!body.classList.contains('home')) {
  let last = scrollY, run = 0;
  const look = () => {
    const y = scrollY, d = y - last; last = y; run = Math.sign(d) === Math.sign(run) ? run + d : d;
    body.classList.toggle('over', y > 60 && (body.classList.contains('case') || body.classList.contains('research')));
    if (y < 90 || run < -24) body.classList.remove('away'); else if (run > 8) body.classList.add('away');
  };
  addEventListener('scroll', look, { passive: true }); look();
  if (fine && !still && document.documentElement.scrollHeight > innerHeight * 1.6) import('lenis').then(({ default: Lenis }) => { new Lenis({ autoRaf: true, lerp: 0.12, anchors: true }); });
}
/* On a phone the menu lies at the top of the page. A small scroll up brings it back from anywhere, a scroll down puts it away. */
{
  const small = matchMedia('(max-width: 860px)'), nav = document.querySelector('.nav'); let last = scrollY, run = 0, out = 0;
  const rest = () => { clearTimeout(out); out = 0; body.classList.remove('back', 'leave'); };
  addEventListener('scroll', () => {
    const y = Math.max(0, scrollY), d = y - last; last = y; if (!d) return; run = Math.sign(d) === Math.sign(run) ? run + d : d;
    if (!small.matches || y < 6) return rest();
    if (run < -14 && y > 90) { clearTimeout(out); out = 0; body.classList.remove('leave'); body.classList.add('back'); }
    else if (run > 8 && body.classList.contains('back') && !out && !nav.contains(document.activeElement)) { body.classList.add('leave'); out = setTimeout(rest, 260); }
  }, { passive: true });
  small.addEventListener('change', rest);
}
for (const v of document.querySelectorAll('video')) {
  if (still) { v.controls = true; continue; }
  new IntersectionObserver((es) => { const e = es[es.length - 1]; e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }, { threshold: 0.25 }).observe(v);
}

/* Steps: the pill follows the pressed button, whoever pressed it */
for (const row of document.querySelectorAll('.years')) {
  const place = () => { const b = row.querySelector('[aria-pressed="true"]'); if (!b || !row.offsetWidth) return; row.style.setProperty('--px', `${b.offsetLeft}px`); row.style.setProperty('--pw', `${b.offsetWidth}px`); row.style.setProperty('--po', '1'); };
  new MutationObserver(place).observe(row, { subtree: true, attributeFilter: ['aria-pressed'] }); new ResizeObserver(place).observe(row); place();
}
