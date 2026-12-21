/* The homepage: the drawing on the left, and nine pictures on the right. The one that is pointed at takes the room, the others make way. */
import { panel } from './panel/index.js';
import { still } from './type.js';
import { prepare } from './walk.js';
const root = document.documentElement, opening = root.classList.contains('intro'), nine = document.querySelector('.nine'), cells = [...nine.children], left = panel(document.querySelector('.panel')), wide = matchMedia('(min-width: 861px)');

/* A picture that is still on its way fades in over its small copy, which then goes */
const bare = () => { for (const c of cells) if (c.querySelector('img').complete) c.style.backgroundImage = 'none'; };
for (const c of cells) { const im = c.querySelector('img'); if (!im.complete) { im.style.opacity = 0; im.addEventListener('load', () => im.decode().catch(() => {}).then(() => { im.style.opacity = ''; im.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease' }).finished.then(() => { if (!root.classList.contains('intro')) bare(); }, () => {}); }), { once: true }); } }

let t0 = performance.now(), raf = 0, wait = 0, open = -1, on = false;
const frame = (t) => { left(Math.max(0, Math.min(0.05, (t - t0) / 1000))); t0 = t; raf = requestAnimationFrame(frame); };
const run = () => { if (on) return; on = true; setTimeout(() => lines().catch(() => {}), 300); t0 = performance.now(); raf = requestAnimationFrame(frame); };
document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (on && !document.hidden) { t0 = performance.now(); raf = requestAnimationFrame(frame); } });

const share = (n) => [0, 1, 2].map((k) => (k === n ? '2.6fr' : '1fr')).join(' ');
function grow(i) {
  if (i === open || root.classList.contains('intro')) return; open = i; const big = i >= 0 && wide.matches;
  nine.style.gridTemplateColumns = big ? share(i % 3) : ''; nine.style.gridTemplateRows = big ? share(Math.floor(i / 3)) : '';
  cells.forEach((c, k) => c.classList.toggle('on', big && k === i)); nine.classList.toggle('busy', big);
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

/* The lines around the portrait. They come last, once the page is there, and rest while they are out of sight. */
const mine = document.querySelector('.mine');
let drawn = false;
const lines = async () => {
  if (drawn) return; drawn = true;
  if (document.readyState !== 'complete') await new Promise((r) => addEventListener('load', r, { once: true }));
  const { default: rings } = await import('../data/rings.json'), box = document.createElement('span'), photo = mine.querySelector('img'), cut = new Image();
  cut.alt = ''; cut.className = 'cut'; cut.sizes = photo.sizes; cut.draggable = false;
  const kind = /avif$/.test(photo.currentSrc) ? 'avif' : 'webp'; cut.srcset = `/art/me-cut-s.${kind} 900w, /art/me-cut.${kind} 1600w`;
  await Promise.all([cut.decode(), photo.decode()]);
  box.className = 'lines'; box.innerHTML = `<svg class="rings" viewBox="0 0 1700 1700" aria-hidden="true">${rings.map((d, i) => `<path d="${d}" pathLength="1" style="--i:${i};opacity:${Math.max(0.14, 1 - i * 0.055)}"/>`).join('')}</svg>`;
  box.append(cut); mine.querySelector('picture').after(box);
  new IntersectionObserver((es) => box.classList.toggle('rest', !es[es.length - 1].isIntersecting)).observe(mine);
};

/* First visit: the walk through Colombo. The drawing and the words on the left wait for it, and come in once the pictures have landed. */
const words = () => { root.classList.add('shown'); root.classList.remove('intro', 'pictures', 'begun'); setTimeout(bare, 1500); run(); };
if (!opening) { run(); bare(); }
else Promise.resolve(window.streets).then(() => {
  /* The files are in. From here the computer gets its own time to get ready. */
  if (!root.classList.contains('intro')) return null;
  root.classList.add('begun');
  clearTimeout(window.late); window.late = setTimeout(words, 9000);
  return prepare(window.streets, cells);
}).catch(() => null).then((walk) => {
  if (!walk || !root.classList.contains('intro')) { document.querySelector('.walk')?.remove(); clearTimeout(window.late); return words(); }
  clearTimeout(window.late); left.warm(); setTimeout(() => { if (root.classList.contains('intro')) { document.querySelector('.walk')?.remove(); words(); } }, 20000); /* whatever happens, the page shows */
  try { sessionStorage.setItem('walked', '1'); } catch {}
  return walk({ pictures: () => root.classList.add('pictures'), words });
}).catch(words);
/* Left out because it was not ready in time */
new MutationObserver((_, o) => { if (!root.classList.contains('intro')) { o.disconnect(); run(); } }).observe(root, { attributeFilter: ['class'] });
