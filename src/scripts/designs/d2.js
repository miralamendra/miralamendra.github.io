/* Design 2 · Index: a live index tracks the reader; content slides in from the right, numbers drift. */
import { boot, show } from './common.js';

boot(({ gsap, ScrollTrigger, SplitText }) => {
  const E = 'expo.out';

  // sidebar slides in, then the headline words rise and tilt into place
  show('.side');
  gsap.from('.side', { xPercent: -100, duration: 1.4, ease: 'expo.inOut', delay: 0.15 });
  const h1 = document.querySelector('.hero h1');
  show([h1, '.now']);
  const sh = SplitText.create(h1, { type: 'lines,words', mask: 'lines' });
  gsap.from(sh.words, { yPercent: 120, rotate: 7, duration: 1.5, ease: E, stagger: 0.06, delay: 0.7 });
  gsap.from('.now', { autoAlpha: 0, x: 40, duration: 1.2, ease: E, delay: 1.3 });

  // the index bar follows the section in view
  const ind = document.querySelector('.ind');
  const links = gsap.utils.toArray('.side li a');
  links.forEach((a) => {
    const sec = document.getElementById(a.dataset.for);
    if (!sec) return;
    ScrollTrigger.create({
      trigger: sec, start: 'top 55%', end: 'bottom 55%',
      onToggle: (st) => {
        if (!st.isActive) return;
        links.forEach((l) => l.classList.toggle('on', l === a));
        gsap.to(ind, { y: a.parentElement.offsetTop + 2, height: a.offsetHeight - 4, duration: 0.8, ease: E });
      },
    });
  });

  // each panel: its parts slide in from the right; the outline number drifts against the scroll
  gsap.utils.toArray('.panel').forEach((sec) => {
    const parts = sec.querySelectorAll(':scope > [data-a], .chips li, .about-g [data-a], .facts [data-a], .cards li');
    show(parts);
    gsap.from(parts, { autoAlpha: 0, x: 70, duration: 1.2, ease: E, stagger: 0.07, scrollTrigger: { trigger: sec, start: 'top 65%', once: true } });
    const big = sec.querySelector('.big');
    if (big) gsap.fromTo(big, { yPercent: 40 }, { yPercent: -40, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // chips pop softly
  gsap.utils.toArray('.chips').forEach((c) => gsap.from(c.children, {
    scale: 0.6, duration: 0.9, ease: 'back.out(2)', stagger: 0.04, scrollTrigger: { trigger: c, start: 'top 85%', once: true } }));

  // the portrait opens from its rounded corner
  const photo = document.querySelector('.photo');
  gsap.fromTo(photo, { clipPath: 'inset(0% 100% 100% 0% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.6, ease: 'expo.inOut',
    scrollTrigger: { trigger: photo, start: 'top 80%', once: true } });
});
