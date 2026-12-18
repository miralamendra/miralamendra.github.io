/* Shared by every page: smooth scrolling, the bar, and lines of text that rise into place. */
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { motionOK } from './gl.js';

gsap.registerPlugin(ScrollTrigger, SplitText);
gsap.defaults({ ease: 'power3.out' });
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger, SplitText };

if (motionOK) {
  const lenis = new Lenis({ lerp: 0.11, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* --mx as plain pixels, for the canvases that line type up with the page margin. */
const root = document.documentElement, probe = document.createElement('i');
probe.style.cssText = 'position:absolute;visibility:hidden;width:var(--mx);height:0';
document.body.append(probe);
const measure = () => root.style.setProperty('--mx-px', probe.getBoundingClientRect().width + 'px');
measure();
addEventListener('resize', measure);

/* The bar takes the tone of whatever is behind it, and leaves while reading downwards. */
const bar = document.getElementById('bar'), parts = [...document.querySelectorAll('[data-tone]')].filter((e) => e !== root);
const fallback = root.dataset.tone;
let last = scrollY;
const onScroll = () => {
  const y = scrollY;
  let tone = fallback;
  for (const s of parts) { const b = s.getBoundingClientRect(); if (b.top <= 38 && b.bottom > 38) tone = s.dataset.tone; }
  if (root.dataset.tone !== tone) root.dataset.tone = tone;
  if (Math.abs(y - last) > 6) { bar.classList.toggle('up', y > last && y > innerHeight * 0.5); last = y; }
};
addEventListener('scroll', onScroll, { passive: true });
export const refreshTone = onScroll;
onScroll();

/* Split into lines and slide them up from behind their own edge. */
export function lines(el) {
  return SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'ln' });
}
document.fonts.ready.then(() => {
  for (const el of document.querySelectorAll('.rv')) {
    if (!motionOK) { el.style.visibility = 'visible'; continue; }
    const s = lines(el);
    gsap.set(el, { visibility: 'visible' });
    gsap.from(s.lines, { yPercent: 112, duration: 1.15, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true }, onComplete: () => s.revert() });
  }
  ScrollTrigger.refresh();
});
