/* Project pages: working maps, and films that play only while they are on screen. */
import { gsap } from './site.js';
import { motionOK, near } from './gl.js';

const el = document.querySelector('[data-live]');
if (el) near(el, async () => {
  const cv = el.querySelector('canvas'), id = el.dataset.live, buttons = [...el.querySelectorAll('.pick button')], D = motionOK ? 1 : 0;
  let go = () => {};
  if (id === 'streets') {
    const { streets } = await import('./streets.js'), S = await streets(cv, { centre: [0.5, 0.56] });
    if (S) {
      const play = () => gsap.fromTo(S.st, { boost: 0 }, { boost: 1, duration: 3 * D, ease: 'power2.inOut', overwrite: 'auto' });
      Object.assign(S.st, { time: 15, tilt: 0.95, turn: -0.3 }); play();
      S.st.onplace = () => gsap.fromTo(S.st, { boost: 0 }, { boost: 1, duration: 1.5 * D, ease: 'power2.out', overwrite: 'auto' });
    }
  }
  if (id === 'growth') { const { growth } = await import('./dots.js'), G = await growth(cv); go = (i) => G && gsap.to(G, { grow: i ? 1 : 0, sim: i === 2 ? 1 : 0, duration: 1.6 * D, ease: 'power2.inOut', overwrite: true }); }
  if (id === 'forest') { const { forest } = await import('./dots.js'), F = await forest(cv); go = (i) => F && gsap.to(F, { year: i, duration: Math.min(2.4, 0.5 + Math.abs(F.year - i) * 0.3) * D, ease: 'sine.inOut', overwrite: true }); }
  if (id === 'cover') { const im = [...el.querySelectorAll('.stack img')]; go = (i) => im.forEach((m, j) => m.classList.toggle('in', j === i)); }
  buttons.forEach((b, i) => b.addEventListener('click', () => { buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); go(i); }));
}, '20%');

for (const v of document.querySelectorAll('video')) {
  if (!motionOK) continue;
  new IntersectionObserver(([e]) => { e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }, { threshold: 0.25 }).observe(v);
}
