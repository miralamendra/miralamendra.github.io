/* The panel on the left of the homepage. Four items take turns; the lines reshape themselves for each one. */
import { still } from '../type.js';
import { stream } from './stream.js';
import { arcs, moment } from './clock.js';

const HOLD = [9, 8, 14, 9], ICON = '<svg viewBox="0 0 14 14" aria-hidden="true"><path class="a" d="M4 2v10M10 2v10"/><path class="b" d="M4 2.2v9.6L11.6 7z"/></svg>';
const two = (v) => String(Math.floor(v)).padStart(2, '0'), clamp = (x) => Math.min(1, Math.max(0, x));

export function panel(box) {
  const host = box.parentElement, c = box.querySelector('.flow'), items = [...box.querySelectorAll('.item')], steps = [...box.querySelectorAll('.steps button')], $ = (s) => box.querySelector(s);
  const quotes = JSON.parse(box.dataset.quotes), q = quotes[moment().index % quotes.length]; items[0].querySelector('.say').textContent = q[0]; items[0].querySelector('.by').textContent = q[1]; $('.which').textContent = moment().y;

  /* Taking turns. The pause button stops it; a click, a swipe or the keyboard moves it by hand. */
  let i = 0, t = 0, paused = false, from = null;
  const go = (n, first) => {
    n = (n + 4) % 4; if (n === i && !first) return; const was = i; i = n; t = 0;
    items.forEach((e, k) => { e.inert = k !== n; e.classList.toggle('on', k === n); }); steps.forEach((b, k) => b.setAttribute('aria-current', String(k === n))); if (still) return;
    items.forEach((e) => e.getAnimations({ subtree: true }).forEach((a) => a.cancel()));
    if (!first) items[was].firstElementChild.animate([{ opacity: 1, visibility: 'visible' }, { opacity: 0, visibility: 'visible' }], { duration: 420, easing: 'ease-out' });
    items[n].querySelectorAll('p').forEach((e, k) => e.animate([{ opacity: 0, transform: 'translateY(8px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 1300, delay: (first ? 450 : 620) + k * 110, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
  };
  steps.forEach((b, k) => { b.onclick = (e) => { e.stopPropagation(); go(k); }; });
  box.addEventListener('click', (e) => { if (!e.target.closest('a') && !String(getSelection())) go(i + 1); });
  box.addEventListener('touchstart', (e) => { from = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  box.addEventListener('touchend', (e) => { if (!from) return; const x = e.changedTouches[0].clientX - from[0], y = e.changedTouches[0].clientY - from[1]; from = null; if (Math.abs(x) > 36 && Math.abs(x) > Math.abs(y)) go(i - Math.sign(x)); }, { passive: true });
  if (!still) { const b = document.createElement('button'), set = () => { b.classList.toggle('off', paused); b.setAttribute('aria-label', paused ? 'Play' : 'Pause'); }; b.type = 'button'; b.className = 'pause'; b.innerHTML = ICON; b.onclick = () => { paused = !paused; set(); }; set(); host.append(b); }

  const m = { x: 0, y: 0, tx: 0, ty: 0, k: 0, on: 0 };
  host.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = host.getBoundingClientRect(); m.tx = e.clientX - r.left; m.ty = e.clientY - r.top; if (!m.on && m.k < 0.05) { m.x = m.tx; m.y = m.ty; } m.on = 1; });
  host.addEventListener('pointerleave', () => { m.on = 0; });

  const gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' }); let flow = null, ring = null;
  const init = () => { flow = stream(gl, still); ring = arcs(gl); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); };
  if (gl) { init(); c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); flow = null; }); c.addEventListener('webglcontextrestored', init); }

  const S = {}, B = $('.pct b'), F = $('.pct i'), L = $('.rest'); let pace = 1, clock = 4, show = 0, fill = 0, fine = 1, slow = 0, begun = false; if (still) go(0, true);
  const size = () => {
    const W = host.clientWidth, H = host.clientHeight, w = box.clientWidth, h = box.clientHeight, r = devicePixelRatio || 1, d = fine ? Math.min(3, r < 2 ? r * 2 : r) : Math.min(1.5, r); if (S.W === W && S.H === H && S.w === w && S.h === h && S.d === d) return;
    const p = box.getBoundingClientRect(), o = host.getBoundingClientRect(), small = innerWidth <= 860 && w < 420, y = p.top - o.top; Object.assign(S, { W, H, w, h, d, small }); c.width = Math.round(W * d); c.height = Math.round(H * d); c.style.cssText = `left:${o.left - p.left}px;top:${-y}px;width:${W}px;height:${H}px`;
    S.R = Math.min(w * (small ? 0.5 : 0.49), h * (small ? 0.46 : 0.45)); S.cx = p.left - o.left + w / 2; S.cy = Math.min(y + h - S.R * (small ? 1.06 : 0.98), y + h * (small ? 0.54 : 0.57)); box.style.setProperty('--ring', S.R + 'px'); box.style.setProperty('--cy', S.cy - y + 'px');
  };
  const step = (dt) => {
    if (!begun && !still) { begun = true; go(0, true); }
    if (!still && !paused) { t += dt; if (t > HOLD[i]) go(i + 1); }
    pace += ((paused ? 0 : 1) - pace) * (1 - Math.exp(-dt * 3)); if (!still) clock += dt * pace; size(); if (!S.w || !S.h) return;
    /* A slow computer gets a lighter drawing */
    if (fine && !still) { slow = dt > 0.03 ? slow + 1 : Math.max(0, slow - 0.5); if (slow > 45) fine = 0; }
    const f = 1 - Math.exp(-dt * 6); m.x += (m.tx - m.x) * f; m.y += (m.ty - m.y) * f; m.k += ((m.on && !still ? 1 : 0) - m.k) * (1 - Math.exp(-dt * 3));
    const year = i === 2; show = still ? +year : clamp(show + (year ? dt / 1.5 : -dt / 0.55)); fill = still ? 1 : year ? clamp(fill + dt / 3) : show ? fill : 0; const e = fill < 1 ? 1 - Math.pow(1 - fill, 3.2) : 1, n = show ? moment() : null;
    if (n) { const v = n.part * 100 * e, w = Math.floor(v); B.textContent = w; F.textContent = (Math.floor((v - w) * 1e6) / 1e6).toFixed(6).slice(1); L.textContent = `${n.left} ${n.left === 1 ? 'day' : 'days'} ${two(n.rest / 3600)}:${two((n.rest / 60) % 60)}:${two(n.rest % 60)} left`; }
    if (!flow) return; gl.viewport(0, 0, c.width, c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    flow(still ? 0 : clock, dt, i, S, m, S.d); if (n) ring(clock, 1 - Math.pow(1 - show, 3), n.fr.map((x) => Math.max(0.002, x * e)), S, m, S.d);
  };
  /* Draws once while nothing shows, so the first real frame is not a slow one */
  step.warm = () => { size(); if (flow && S.w) { gl.viewport(0, 0, c.width, c.height); flow(clock, 0, 0, S, m, S.d); } };
  return step;
}
