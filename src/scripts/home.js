/* The homepage wheel. One number, `p`, is the position on the wheel. The pictures and the names are
   both drawn from it, so they always move together. */
import { still } from './type.js';
import { panel } from './panel/index.js';

const $ = (s) => document.querySelector(s), stage = $('.stage'), slides = [...document.querySelectorAll('.slide')], pics = slides.map((s) => s.firstElementChild);
const rows = [...document.querySelectorAll('.names li')], links = rows.map((r) => r.firstElementChild), left = panel($('.panel'));
const N = slides.length, wrap = (d) => d - N * Math.round(d / N), mod = (i) => ((i % N) + N) % N, root = document.documentElement;
let start = 0; try { const s = sessionStorage.getItem('at'); start = Math.max(0, links.findIndex((a) => s && a.pathname.includes(`/${s}/`))); } catch {}
let p = start, goal = start, now = -1, live = !root.classList.contains('intro'), H = 46, small = false;

const size = () => { small = innerWidth <= 860; H = small ? 38 : Math.max(44, Math.min(56, innerHeight * 0.058)); };
function name(i) {
  if (i === now) return; now = i;
  links.forEach((l, j) => l.setAttribute('aria-current', String(j === i)));
  for (const j of [i, mod(i + 1), mod(i - 1)]) pics[j].loading = 'eager';
}
/* The next picture is drawn up over the one before it, and both drift a little slower than the edge between them */
function place() {
  for (let i = 0; i < N; i++) {
    const d = wrap(i - p), s = slides[i], far = Math.abs(d) >= 0.999;
    s.style.visibility = far ? 'hidden' : 'visible';
    if (!far) { s.style.zIndex = d > 0 ? 2 : 1; s.style.clipPath = d > 0 ? `inset(${d * 100}% 0 0 0)` : 'none'; pics[i].style.transform = d ? `translate3d(0,${d * (d > 0 ? 30 : 22)}%,0)` : 'none'; }
    const a = Math.abs(d), r = rows[i]; r.style.visibility = a > 1.9 ? 'hidden' : 'visible';
    r.style.transform = `translate3d(0,${d * H}px,0) scale(${small ? 1 : 1.14 - Math.min(1, a) * 0.14})`; r.style.opacity = a < 1 ? 1 - a * 0.42 : Math.max(0, 0.58 * (2 - a));
  }
  name(mod(Math.round(p)));
}

/* Wheel, drag and keys all move the goal; it then rests on a whole project. */
let rest = 0, drag = null, t0 = performance.now(), raf = 0;
const turn = (n) => { goal = Math.round(goal) + n; };
const settle = (ms) => { clearTimeout(rest); rest = setTimeout(() => { goal = Math.round(goal); }, ms); };
function frame(t) {
  const dt = Math.max(0, Math.min(0.05, (t - t0) / 1000)); t0 = t; const was = p;
  if (live) { p += (goal - p) * (still ? 1 : 1 - Math.exp(-dt * 6.5)); if (Math.abs(goal - p) < 0.0004) p = goal; if (p !== was || now < 0) place(); }
  left(dt); raf = requestAnimationFrame(frame);
}
let sum = 0, lastWheel = 0;
addEventListener('wheel', (e) => {
  if (e.ctrlKey) return; e.preventDefault(); if (!live) return finish();
  const t = performance.now(), d = e.deltaMode === 1 ? e.deltaY * 34 : e.deltaY; if (t - lastWheel > 220) sum = 0; lastWheel = t;
  if (Math.abs(d) >= 90) { sum += Math.sign(d); if (Math.abs(sum) === 1 || Math.abs(sum) % 2 === 1) turn(Math.sign(d)); } else { goal += d / 420; settle(130); }
}, { passive: false });
stage.addEventListener('pointerdown', (e) => { if (e.button) return; drag = { y: e.clientY, g: goal, far: 0, id: e.pointerId }; });
addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== drag.id) return; const d = e.clientY - drag.y; drag.far = Math.max(drag.far, Math.abs(d)); if (drag.far > 6 && live) { goal = drag.g - d / (small ? 190 : 260); } });
const up = (e) => { if (!drag) return; const d = drag; drag = null; if (d.far > 6) { const k = goal - d.g; goal = Math.abs(k) > 0.16 && Math.abs(k) < 0.5 ? d.g + Math.sign(k) : Math.round(goal); } else if (live && e.type === 'pointerup' && !e.target.closest('a')) links[now].click(); else if (!live) finish(); };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
stage.addEventListener('dragstart', (e) => e.preventDefault());
/* A name that is not in the middle comes to the middle first */
links.forEach((a, i) => { a.addEventListener('click', (e) => { if (i !== now && e.detail) { e.preventDefault(); goal = Math.round(p) + wrap(i - Math.round(p)); } }); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) goal = Math.round(p) + wrap(i - Math.round(p)); }); });
addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey) return; const k = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (k) { e.preventDefault(); live ? turn(k) : finish(); } else if (e.key === 'Enter' && document.activeElement === document.body) links[now].click(); });

/* First visit: the pictures arrive as a loose pile, straighten into a column, and the middle one opens. */
let running = [], done = live;
function finish() { if (done) return; done = true; running.forEach((a) => a.cancel()); slides.forEach((s) => { s.style.cssText = ''; }); live = true; place(); root.classList.remove('intro'); }
async function intro() {
  await Promise.race([Promise.all(pics.slice(0, N).map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); })), new Promise((r) => setTimeout(r, 1200))]);
  if (done) return; const h = stage.clientHeight, w = stage.clientWidth, k = small ? 0.24 : 0.17, gap = h * k + 8, order = slides.map((_, i) => i).sort((a, b) => Math.abs(wrap(b - p)) - Math.abs(wrap(a - p))), E = 'cubic-bezier(.76,0,.24,1)';
  order.forEach((i, n) => {
    const s = slides[i], d = wrap(i - p), me = d === 0, rx = Math.sin(i * 12.9) * w * 0.07, ry = Math.cos(i * 7.7) * h * 0.06, sx = Math.sin(i * 5.1) * w * 0.018, c = `translate(${me ? 0 : sx}px,${d * gap}px) scale(${k})`;
    s.style.visibility = 'visible'; s.style.zIndex = n + 1; s.style.borderRadius = '18px';
    running.push(s.animate([
      { transform: `translate(${rx}px,${ry + 26}px) scale(${k * 0.9})`, opacity: 0, offset: 0, easing: 'cubic-bezier(.16,1,.3,1)' },
      { transform: `translate(${rx}px,${ry}px) scale(${k})`, opacity: 1, offset: 0.16 + n * 0.012, easing: 'linear' },
      { transform: `translate(${rx}px,${ry}px) scale(${k})`, opacity: 1, offset: 0.34, easing: E },
      { transform: c, opacity: 1, offset: 0.62, easing: E },
      { transform: me ? 'none' : `translate(${sx}px,${d * gap + Math.sign(d) * h * 0.62}px) scale(${k})`, opacity: 1, offset: 1 },
    ], { duration: 2350, delay: n * 34, fill: 'both' }));
  });
  await running[running.length - 1].finished.catch(() => {}); finish();
}
size(); addEventListener('resize', size); if (live) place(); else { place(); slides.forEach((s) => (s.style.visibility = 'hidden')); intro(); }
raf = requestAnimationFrame(frame);
document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden) { t0 = performance.now(); raf = requestAnimationFrame(frame); } });
addEventListener('pagehide', () => { try { const s = links[now].pathname.split('/')[2]; sessionStorage.setItem('at', s || ''); } catch {} });
