/* The homepage: the drawing on the left, and nine pictures on the right. The one that is pointed at takes the room, the others make way. */
import { panel } from './panel/index.js';
import { still } from './type.js';
const root = document.documentElement, nine = document.querySelector('.nine'), cells = [...nine.children], left = panel(document.querySelector('.panel')), wide = matchMedia('(min-width: 861px)');

let t0 = performance.now(), raf = 0, wait = 0, open = -1;
const frame = (t) => { left(Math.max(0, Math.min(0.05, (t - t0) / 1000))); t0 = t; raf = requestAnimationFrame(frame); };
raf = requestAnimationFrame(frame);
document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden) { t0 = performance.now(); raf = requestAnimationFrame(frame); } });

const share = (n) => [0, 1, 2].map((k) => (k === n ? '2.6fr' : '1fr')).join(' ');
function grow(i) {
  if (i === open || root.classList.contains('intro')) return; open = i; const on = i >= 0 && wide.matches;
  nine.style.gridTemplateColumns = on ? share(i % 3) : ''; nine.style.gridTemplateRows = on ? share(Math.floor(i / 3)) : '';
  cells.forEach((c, k) => c.classList.toggle('on', on && k === i)); nine.classList.toggle('busy', on);
}
/* A short wait, so that passing over a picture does not set it off */
const soon = (i, ms) => { clearTimeout(wait); wait = setTimeout(grow, ms, i); };
cells.forEach((c, i) => {
  c.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && i !== open) { if (c.dataset.due) return; c.dataset.due = 1; soon(i, 70); } });
  c.addEventListener('pointerleave', () => { delete c.dataset.due; });
  c.addEventListener('focus', () => { if (c.matches(':focus-visible')) soon(i, 0); });
  c.addEventListener('click', (e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && c.dataset.slug !== 'about') c.style.viewTransitionName = 'stage'; });
});
nine.addEventListener('pointerleave', () => soon(-1, 200)); nine.addEventListener('focusout', (e) => { if (!nine.contains(e.relatedTarget)) soon(-1, 0); });
wide.addEventListener('change', () => { open = -2; grow(-1); });
addEventListener('pageshow', (e) => { if (e.persisted) cells.forEach((c) => { c.style.viewTransitionName = ''; }); });

/* First visit: the portrait stands alone, then the others open around it. Left out when the picture is slow to come. */
root.classList.remove('home-wait');
if (root.classList.contains('intro')) {
  const me = document.querySelector('.mine img'), go = () => { nine.classList.add('slow'); nine.offsetWidth; root.classList.remove('intro'); setTimeout(() => nine.classList.remove('slow'), 1700); };
  if (still || !wide.matches) root.classList.remove('intro');
  else Promise.race([me.decode().then(() => true, () => false), new Promise((r) => setTimeout(r, 1200, false))]).then((ok) => setTimeout(go, ok ? 650 : 0));
}
