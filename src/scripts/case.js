/* Project pages: the two working maps. */
import { motionOK, near } from './gl.js';

/* Moves one number from `a` to `b`; starting again replaces the run before it */
let run = 0;
const sine = (x) => (1 - Math.cos(Math.PI * x)) / 2;
function to(a, b, seconds, ease, set, done) {
  const me = ++run, t0 = performance.now();
  const step = (t) => { if (me !== run) return; const k = seconds ? Math.min(1, Math.max(0, (t - t0) / 1000 / seconds)) : 1; set(a + (b - a) * (ease ? ease(k) : k)); if (k < 1) requestAnimationFrame(step); else done?.(); };
  requestAnimationFrame(step);
}

const el = document.querySelector('[data-live]');
if (el) near(el, async () => {
  const cv = el.querySelector('canvas'), T = motionOK ? 1 : 0;
  if (el.dataset.live === 'streets') {
    const { streets } = await import('./streets.js'), S = await streets(cv);
    if (!S) return;
    const walk = (s) => to(0, 15, s * T, sine, (v) => { S.time = v; });
    const pin = el.querySelector('.from');
    S.onmove = (x, y) => { pin.style.transform = `translate(${x}px,${y}px)`; };
    S.onplace = () => walk(2);
    el.classList.add('on'); walk(2.8);
  } else {
    const { forest } = await import('./dots.js'), F = await forest(cv), buttons = [...el.parentElement.querySelectorAll('.years button')];
    if (!F) return;
    const press = (i) => buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    const go = (i, s, ease) => to(F.year, i, s * T, ease, (v) => { F.year = v; press(Math.round(v)); }, () => press(i));
    el.classList.add('on'); go(9, 6.5);
    buttons.forEach((b, i) => b.addEventListener('click', () => go(i, Math.min(3, 0.7 + Math.abs(F.year - i) * 0.35), sine)));
  }
}, '0%');
