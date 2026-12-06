/* Design 1 · Monument: letters gather from the centre; projects take turns on a pinned stage. */
import { boot, show } from './common.js';

boot(({ gsap, ScrollTrigger, SplitText }) => {
  const E = 'expo.out';
  const intro = gsap.timeline({ delay: 0.2 });

  show('.bar');
  intro.from('.bar', { autoAlpha: 0, y: -14, duration: 1.4, ease: E }, 1.1);

  // hero: the headline gathers from its centre, softly coming into focus
  const h1 = document.querySelector('.hero h1');
  show([h1, '.hero .kicker']);
  const sh = SplitText.create(h1, { type: 'words,chars' });
  intro.from(sh.chars, { autoAlpha: 0, yPercent: 70, filter: 'blur(14px)', duration: 1.8, ease: E, stagger: { each: 0.022, from: 'center' } }, 0)
       .from('.hero .kicker', { autoAlpha: 0, letterSpacing: '1em', duration: 2, ease: E }, 0.5);
  gsap.to('.hero-in', { scale: 0.9, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 25%', scrub: true } });

  // stage: pinned; each project takes the centre, then gives way to the next
  const projs = gsap.utils.toArray('.proj');
  const nums = gsap.utils.toArray('.nums span');
  gsap.set(projs.slice(1), { autoAlpha: 0 });
  gsap.set(nums.slice(1), { yPercent: 110 });
  const tl = gsap.timeline({ scrollTrigger: { trigger: '.stage', start: 'top top', end: `+=${projs.length * 100}%`, pin: true, scrub: 0.8 } });
  projs.forEach((p, i) => {
    const parts = p.querySelectorAll('.kind, h2, .text, .spec');
    if (i > 0) {
      tl.to(projs[i - 1].querySelectorAll('.kind, h2, .text, .spec'), { autoAlpha: 0, y: -50, filter: 'blur(10px)', stagger: 0.04, duration: 0.5 }, `p${i}`)
        .to(nums[i - 1], { yPercent: -110, duration: 0.5 }, `p${i}`)
        .fromTo(nums[i], { yPercent: 110 }, { yPercent: 0, duration: 0.5 }, `p${i}+=0.2`)
        .set(p, { autoAlpha: 1 }, `p${i}+=0.2`)
        .from(parts, { autoAlpha: 0, y: 60, filter: 'blur(10px)', stagger: 0.06, duration: 0.6 }, `p${i}+=0.25`);
    }
    tl.to({}, { duration: 0.8 });   // hold so each project can be read
  });
  // the first project arrives as the stage scrolls in
  gsap.from(projs[0].querySelectorAll('.kind, h2, .text, .spec'), {
    autoAlpha: 0, y: 60, filter: 'blur(10px)', stagger: 0.08, duration: 1.4, ease: E,
    scrollTrigger: { trigger: '.stage', start: 'top 60%', once: true },
  });

  // portrait opens as a circle; statement words come into focus
  show('.disc');
  gsap.fromTo('.disc', { clipPath: 'circle(0% at 50% 50%)', scale: 1.2 }, {
    clipPath: 'circle(50% at 50% 50%)', scale: 1, duration: 1.8, ease: 'expo.inOut',
    scrollTrigger: { trigger: '.disc', start: 'top 85%', once: true },
  });
  document.querySelectorAll('.statement').forEach((el) => {
    show(el);
    const s = SplitText.create(el, { type: 'words' });
    gsap.from(s.words, { autoAlpha: 0, filter: 'blur(8px)', y: 14, duration: 1.4, ease: E, stagger: { each: 0.025, from: 'center' },
      scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  });

  // everything else rises gently, in reading order
  const rest = gsap.utils.toArray('main [data-a]').filter((el) => !el.closest('.hero') && !el.matches('.disc, .statement, .mail'));
  gsap.set(rest, { autoAlpha: 0, y: 24 });
  ScrollTrigger.batch(rest, {
    start: 'clamp(top 90%)', once: true,
    onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: 1.3, ease: E, stagger: 0.1, overwrite: true }),
  });

  // email letters gather from the centre
  const mail = document.querySelector('.mail');
  show(mail);
  const sm = SplitText.create(mail, { type: 'chars' });
  gsap.from(sm.chars, { autoAlpha: 0, yPercent: 60, duration: 1.2, ease: E, stagger: { each: 0.02, from: 'center' },
    scrollTrigger: { trigger: mail, start: 'clamp(top 92%)', once: true } });
});

