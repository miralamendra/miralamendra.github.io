/* Design 3 · Reel: the headline lines slide in from opposite sides; projects run sideways on a pinned strip. */
import { boot, show } from './common.js';

boot(({ gsap, ScrollTrigger, SplitText }) => {
  const E = 'expo.out';
  const intro = gsap.timeline({ delay: 0.25 });
  show(['.top', '.l1', '.l2', '.meta [data-a]']);
  intro.from('.l1', { xPercent: -24, autoAlpha: 0, duration: 1.8, ease: E }, 0)
       .from('.l2', { xPercent: 24, autoAlpha: 0, duration: 1.8, ease: E }, 0.12)
       .from('.meta [data-a]', { autoAlpha: 0, y: 20, duration: 1.2, ease: E, stagger: 0.1 }, 0.8)
       .from('.top', { autoAlpha: 0, y: -12, duration: 1.2, ease: E }, 1);
  gsap.to('.hero h1', { xPercent: -8, autoAlpha: 0.15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    // the strip: vertical scroll drives it sideways; a hairline shows how far along
    const track = document.querySelector('.track');
    const dist = () => track.scrollWidth - innerWidth;
    const run = gsap.to(track, { x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.reel', start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.9, invalidateOnRefresh: true } });
    gsap.to('.progress span', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.reel', start: 'top top', end: () => `+=${dist()}`, scrub: true } });
    // inside each frame: the giant number lags, the copy arrives as the frame reaches centre
    gsap.utils.toArray('.frame').forEach((f) => {
      gsap.fromTo(f.querySelector('.num'), { xPercent: 30 }, { xPercent: -30, ease: 'none',
        scrollTrigger: { trigger: f, containerAnimation: run, start: 'left right', end: 'right left', scrub: true } });
      const s = SplitText.create(f.querySelector('h2'), { type: 'words,chars', wordsClass: 'w' });
      gsap.from([f.querySelector('.tag'), ...s.chars, f.querySelector('.text'), f.querySelector('.spec')], {
        autoAlpha: 0, rotateX: -80, yPercent: 40, transformOrigin: '50% 100%', duration: 1, ease: 'back.out(1.6)', stagger: 0.012,
        scrollTrigger: { trigger: f, containerAnimation: run, start: 'left 70%', once: true } });
    });
  });
  mm.add('(max-width: 900px)', () => {
    gsap.utils.toArray('.frame .copy').forEach((c) => gsap.from(c.children, { autoAlpha: 0, y: 30, duration: 1.1, ease: E, stagger: 0.08,
      scrollTrigger: { trigger: c, start: 'top 80%', once: true } }));
  });

  // portrait wipes in from the left while the statement flips up word by word
  show('.photo');
  gsap.fromTo('.photo', { clipPath: 'inset(0% 100% 0% 0% round 20px)' }, { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.6, ease: 'expo.inOut',
    scrollTrigger: { trigger: '.photo', start: 'top 80%', once: true } });
  gsap.from('.photo img', { scale: 1.3, duration: 2.2, ease: E, scrollTrigger: { trigger: '.photo', start: 'top 80%', once: true } });
  document.querySelectorAll('.statement, .mail').forEach((el) => {
    show(el);
    const s = SplitText.create(el, { type: 'words' });
    gsap.from(s.words, { autoAlpha: 0, rotateX: -70, yPercent: 50, transformOrigin: '50% 100%', duration: 1, ease: 'back.out(1.4)', stagger: 0.03,
      scrollTrigger: { trigger: el, start: 'clamp(top 88%)', once: true } });
  });

  // columns rise one after another, left to right
  const rest = gsap.utils.toArray('main [data-a]').filter((el) => !el.closest('.hero') && !el.matches('.photo, .statement, .mail'));
  gsap.set(rest, { autoAlpha: 0, y: 34 });
  ScrollTrigger.batch(rest, { start: 'clamp(top 90%)', once: true,
    onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: 1.2, ease: E, stagger: 0.12, overwrite: true }) });
});
