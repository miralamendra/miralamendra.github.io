import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// One quiet motion shared by every design: items rise gently once as they arrive.
const root = document.documentElement;
const still = /[?&](still|end)(=|&|$)/.test(location.search);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!still && !reduce) {
  root.classList.add('motion');
  const items = gsap.utils.toArray<HTMLElement>('[data-fade]');
  gsap.set(items, { autoAlpha: 0, y: 18 });
  ScrollTrigger.batch(items, {
    start: 'top 92%',
    once: true,
    onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1, ease: 'power2.out', stagger: 0.09 }),
  });
}
