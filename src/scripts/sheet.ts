import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const endNow = /[?&]end(=|&|$)/.test(location.search);

/* One quiet motion only: things fade up gently once, as they arrive. */
if (root.classList.contains('js')) {
  const items = gsap.utils.toArray<HTMLElement>('[data-fade]');
  if (endNow) {
    gsap.set(items, { autoAlpha: 1, y: 0 });
  } else {
    ScrollTrigger.batch(items, {
      start: 'top 92%',
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power2.out', stagger: 0.08 }),
    });
  }
}

/* Header: mark the section in view. */
const links = gsap.utils.toArray<HTMLAnchorElement>('.head nav a');
['#work', '#publication', '#experience', '#contact'].forEach((id) => {
  ScrollTrigger.create({
    trigger: id,
    start: 'top 45%',
    end: 'bottom 45%',
    onToggle: (s) => {
      if (s.isActive) links.forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === id)));
    },
  });
});
ScrollTrigger.create({
  trigger: '#work',
  start: 'top 45%',
  onLeaveBack: () => links.forEach((a) => a.setAttribute('aria-current', 'false')),
});
