/* Shared motion base for the meadow designs: GSAP plugins, Lenis smooth scroll on GSAP's clock,
   anchor links, and a start hook that only runs when motion is allowed (`js-motion` on <html>). */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

export { gsap, ScrollTrigger, SplitText };

export function boot(run) {
  const root = document.documentElement;
  const go = () => {
    if (!root.classList.contains('js-motion')) return;
    gsap.registerPlugin(ScrollTrigger, SplitText);
    root.classList.add('motion-ready');
    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const el = id === '#main' ? 0 : document.querySelector(id);
      if (el === null) return;
      e.preventDefault();
      lenis.scrollTo(el, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) });
    }));
    document.fonts.ready.then(() => {
      run({ gsap, ScrollTrigger, SplitText, lenis });
      requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    addEventListener('load', () => ScrollTrigger.refresh());
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', go);
  else go();
}

// reveal helper: make hidden [data-a] elements visible before tweening them
export const show = (els) => gsap.set(els, { visibility: 'visible' });
