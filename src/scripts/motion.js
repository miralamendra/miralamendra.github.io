/* Motion: GSAP + ScrollTrigger + SplitText, Lenis smooth scroll.
   Opt-in through the `js-motion` class set in <head>; without it the page is fully readable. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

const root = document.documentElement;

// The homepage's reveal: masked line rise.
const RECIPES = {
  base: { type: 'lines', mask: 'lines', target: 'lines', from: { yPercent: 112 }, dur: 1.4, stagger: 0.08, ease: 'expo.out',
          rule: { scaleX: 0, transformOrigin: '0% 50%' } },
};

function start() {
  if (!root.classList.contains('js-motion')) return;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  root.classList.add('motion-ready');
  const EASE = 'expo.out';

  // smooth scroll, driven by GSAP's ticker so scroll and animation share one clock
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

  const run = () => {
    const hero = document.querySelector('.hero');

    // header and hero arrive together
    const intro = gsap.timeline({ delay: 0.25 });
    intro.fromTo('.top', { autoAlpha: 0, y: -12 }, { autoAlpha: 1, y: 0, duration: 1.4, ease: EASE }, 0.9);

    // headings and statements: each type study reveals in its own way
    const R = RECIPES[root.dataset.variant] || RECIPES.base;
    document.querySelectorAll('[data-split]').forEach((el) => {
      const inHero = hero.contains(el);
      SplitText.create(el, {
        type: R.type, mask: R.mask, linesClass: 'ln', wordsClass: 'w', charsClass: 'ch', autoSplit: true,
        onSplit(self) {
          gsap.set(el, { visibility: 'visible' });
          const targets = self[R.target];
          const each = Math.min(inHero ? R.stagger * 1.4 : R.stagger, (inHero ? 1.6 : 1.2) / targets.length);
          const to = { ...(R.to || {}), duration: inHero ? R.dur * 1.2 : R.dur, ease: R.ease, stagger: each };
          const make = (vars) => R.to ? gsap.fromTo(targets, R.from, { ...to, ...vars }) : gsap.from(targets, { ...R.from, ...to, ...vars });
          if (inHero) { const tw = make({ paused: true }); intro.add(tw.play(), 0); return tw; }
          return make({ scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
        },
      });
    });

    // rules draw in, from the side or centre each study prefers
    gsap.utils.toArray('.rule').forEach((el) => {
      const t = { ...R.rule, duration: 1.8, ease: 'expo.inOut' };
      if (hero.contains(el)) intro.from(el, t, 0.35);
      else gsap.from(el, { ...t, scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });

    // quiet elements settle in, in reading order within each block
    const fades = gsap.utils.toArray('[data-fade]');
    const heroFades = fades.filter((el) => hero.contains(el));
    const restFades = fades.filter((el) => !hero.contains(el));
    heroFades.forEach((el, i) => intro.fromTo(el, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1.3, ease: EASE }, 0.9 + i * 0.08));
    gsap.set(restFades, { autoAlpha: 0, y: 22 });
    ScrollTrigger.batch(restFades, {
      start: 'clamp(top 92%)', once: true,
      onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 1.3, ease: EASE, stagger: 0.09, overwrite: true }),
    });

    // the hero recedes as the first project arrives
    gsap.to('.hero-inner', {
      yPercent: -18, autoAlpha: 0, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 30%', scrub: true },
    });

    // portrait: opens from the bottom, then drifts gently inside its frame
    const pic = document.querySelector('.portrait');
    if (pic) {
      gsap.timeline({ scrollTrigger: { trigger: pic, start: 'top 85%', once: true } })
        .fromTo(pic, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.7, ease: 'expo.inOut' })
        .from(pic.querySelector('img'), { scale: 1.25, duration: 2.2, ease: EASE }, 0);
      gsap.fromTo(pic.querySelector('picture'), { yPercent: -5 }, {
        yPercent: 5, ease: 'none',
        scrollTrigger: { trigger: pic, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    }

    // measure again once layout has settled (fonts, split lines, images)
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };
  document.fonts.ready.then(run);
  addEventListener('load', () => ScrollTrigger.refresh());
}

if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start);
else start();
