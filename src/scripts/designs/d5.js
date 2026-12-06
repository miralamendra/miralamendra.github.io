/* Design 5 · Giant: the name rises edge to edge and parts on scroll; a band of methods runs with the
   scroll's speed; project rows open and close. The rows work without motion too. */
import { boot, show, gsap } from './common.js';

// project rows open one at a time (plain behaviour first, animated when motion is on)
const animated = () => document.documentElement.classList.contains('motion-ready');
document.querySelectorAll('.row-h').forEach((btn) => btn.addEventListener('click', () => {
  const open = btn.getAttribute('aria-expanded') === 'true';
  document.querySelectorAll('.row-h').forEach((b) => {
    const body = document.getElementById(b.getAttribute('aria-controls'));
    const want = b === btn ? !open : false;
    if ((b.getAttribute('aria-expanded') === 'true') === want) return;
    b.setAttribute('aria-expanded', String(want));
    if (!animated()) { body.hidden = !want; return; }
    if (want) { body.hidden = false; gsap.fromTo(body, { height: 0 }, { height: 'auto', duration: 0.9, ease: 'expo.out', onComplete: () => window.dispatchEvent(new Event('resize')) }); }
    else gsap.to(body, { height: 0, duration: 0.6, ease: 'expo.inOut', onComplete: () => { body.hidden = true; gsap.set(body, { clearProps: 'height' }); } });
  });
}));

boot(({ gsap, ScrollTrigger, SplitText }) => {
  const E = 'expo.out';
  show(['.top', '.first', '.last', '.intro']);
  const intro = gsap.timeline({ delay: 0.2 });
  const f = SplitText.create('.first', { type: 'chars' }), l = SplitText.create('.last', { type: 'chars' });
  intro.from(f.chars, { yPercent: 110, duration: 1.5, ease: E, stagger: 0.05 }, 0)
       .from(l.chars, { yPercent: -110, duration: 1.5, ease: E, stagger: { each: 0.04, from: 'end' } }, 0.15)
       .from('.intro', { autoAlpha: 0, y: 24, duration: 1.3, ease: E }, 0.9)
       .from('.top', { autoAlpha: 0, duration: 1.2, ease: E }, 1.1);
  gsap.set(['.first', '.last'], { overflow: 'hidden' });
  // the two halves of the name drift apart as you leave
  gsap.to('.first', { xPercent: -14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.last', { xPercent: 10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // band of methods: drifts on its own, speeds up and reverses with the scroll
  const band = document.querySelector('.band-in');
  const half = () => band.scrollWidth / 2;
  let x = 0, dir = -1, boost = 0;
  ScrollTrigger.create({ trigger: '.band', start: 'top bottom', end: 'bottom top',
    onUpdate: (st) => { dir = st.direction > 0 ? -1 : 1; boost = Math.min(18, Math.abs(st.getVelocity()) / 120); } });
  gsap.ticker.add((t, dt) => {
    boost *= 0.94;
    x += dir * (0.6 + boost) * (dt / 16.7);
    const h = half(); if (x <= -h) x += h; if (x > 0) x -= h;
    band.style.transform = `translate3d(${x}px,0,0)`;
  });

  // rows wipe up from their baseline; everything else settles
  const rows = gsap.utils.toArray('.row');
  show(rows);
  gsap.from(rows.map((r) => r.querySelector('.row-h')), { clipPath: 'inset(100% 0% 0% 0%)', y: 30, duration: 1.2, ease: E, stagger: 0.1,
    scrollTrigger: { trigger: '.rows', start: 'top 80%', once: true } });
  show('.photo');
  gsap.fromTo('.photo', { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 24px 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 24px 24px)', duration: 1.8, ease: 'expo.inOut',
    scrollTrigger: { trigger: '.photo', start: 'top 85%', once: true } });
  const mail = document.querySelector('.mail');
  show(mail);
  const sm = SplitText.create(mail, { type: 'chars' });
  gsap.from(sm.chars, { yPercent: 100, autoAlpha: 0, duration: 1.2, ease: E, stagger: 0.025, scrollTrigger: { trigger: mail, start: 'clamp(top 95%)', once: true } });
  const rest = gsap.utils.toArray('main [data-a]').filter((el) => !el.closest('.hero') && !el.matches('.row, .photo, .mail'));
  gsap.set(rest, { autoAlpha: 0, y: 28 });
  ScrollTrigger.batch(rest, { start: 'clamp(top 92%)', once: true,
    onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: 1.2, ease: E, stagger: 0.1, overwrite: true }) });
});
