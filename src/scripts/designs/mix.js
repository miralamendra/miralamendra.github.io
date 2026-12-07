/* Hybrid motion: Monument's intro (letters gather from the centre), Reel's pinned sideways strip,
   Cinema's letterbox and subtitles. Which parts run comes from data attributes on .mx. */
import { boot, show } from './common.js';

boot(({ gsap, ScrollTrigger, SplitText }) => {
  const mx = document.querySelector('.mx');
  const { bars, reel, rest } = mx.dataset;
  const E = 'expo.out';

  // ---------- letterbox ----------
  if (bars === 'always') {
    gsap.from('.b-top', { yPercent: -100, duration: 1.6, ease: 'expo.inOut', delay: 0.15 });
    gsap.from('.b-bot', { yPercent: 100, duration: 1.6, ease: 'expo.inOut', delay: 0.15 });
  }
  if (bars === 'reel') {
    // bars close in as the strip takes over, and open again when it lets go
    gsap.set('.b-top', { yPercent: -100 }); gsap.set('.b-bot', { yPercent: 100 });
    const close = (on) => {
      gsap.to('.b-top', { yPercent: on ? 0 : -100, duration: 1.1, ease: 'expo.inOut', overwrite: true });
      gsap.to('.b-bot', { yPercent: on ? 0 : 100, duration: 1.1, ease: 'expo.inOut', overwrite: true });
    };
    ScrollTrigger.create({ trigger: '.reel', start: 'top 35%', end: 'bottom 65%', onToggle: (st) => close(st.isActive) });
  }

  // ---------- intro: Monument's gather ----------
  const intro = gsap.timeline({ delay: bars === 'always' ? 0.9 : 0.25 });
  const h1 = document.querySelector('.hero h1');
  show([h1, '.hero .kicker', '.top']);
  const sh = SplitText.create(h1, { type: 'words,chars' });
  intro.from(sh.chars, { autoAlpha: 0, yPercent: 70, filter: 'blur(10px)', duration: 1.8, ease: E, stagger: { each: 0.022, from: 'center' }, force3D: true,
         onComplete: () => gsap.set(sh.chars, { clearProps: 'filter,willChange' }) }, 0)
       .from('.hero .kicker', { autoAlpha: 0, letterSpacing: '1em', duration: 2, ease: E }, 0.5)
       .from('.top', { autoAlpha: 0, y: -12, duration: 1.3, ease: E }, 1.1);
  gsap.to('.hero-in', { scale: 0.9, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 25%', scrub: true } });

  // ---------- reel ----------
  const revealCopy = (copy, opts) => {
    const h2 = copy.querySelector('h2');
    if (reel === 'left') {
      const s = SplitText.create(h2, { type: 'words,chars', wordsClass: 'w' });
      return gsap.from([copy.querySelector('.tag'), ...s.chars, copy.querySelector('.text'), copy.querySelector('.spec')], {
        autoAlpha: 0, rotateX: -80, yPercent: 40, transformOrigin: '50% 100%', duration: 1, ease: 'back.out(1.6)', stagger: 0.012, ...opts });
    }
    if (reel === 'center') {
      const s = SplitText.create(h2, { type: 'words,chars' });
      const tl = gsap.timeline(opts);
      tl.from(s.chars, { autoAlpha: 0, yPercent: 60, filter: 'blur(10px)', duration: 1.3, ease: E, stagger: { each: 0.018, from: 'center' } }, 0)
        .from([copy.querySelector('.tag'), copy.querySelector('.text'), copy.querySelector('.spec')], { autoAlpha: 0, y: 24, filter: 'blur(6px)', duration: 1.1, ease: E, stagger: 0.12 }, 0.25);
      return tl;
    }
    // caption: lines arrive one after another like subtitles
    const lines = [];
    copy.querySelectorAll('.tag, h2, .text').forEach((el) => lines.push(...SplitText.create(el, { type: 'lines' }).lines));
    lines.push(copy.querySelector('.spec'));
    return gsap.from(lines, { autoAlpha: 0, yPercent: 60, duration: 1.1, ease: 'power3.out', stagger: 0.14, force3D: true, ...opts });
  };

  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const track = document.querySelector('.track');
    const dist = () => track.scrollWidth - innerWidth;
    const run = gsap.to(track, { x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.reel', start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.5, invalidateOnRefresh: true, anticipatePin: 1 } });
    gsap.to('.progress span', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.reel', start: 'top top', end: () => `+=${dist()}`, scrub: true } });
    gsap.utils.toArray('.frame').forEach((f, i) => {
      gsap.fromTo(f.querySelector('.num'), { xPercent: reel === 'center' ? -20 : 30 }, { xPercent: reel === 'center' ? -80 : -30, ease: 'none',
        scrollTrigger: { trigger: f, containerAnimation: run, start: 'left right', end: 'right left', scrub: true } });
      const st = i === 0 ? { trigger: '.reel', start: 'top 55%', once: true } : { trigger: f, containerAnimation: run, start: 'left 65%', once: true };
      revealCopy(f.querySelector('.copy'), { scrollTrigger: st });
    });
    // with no letterbox to pass behind, the strip fades out before it can run into the menu
    if (bars === 'none') gsap.to(['.track', '.progress'], { autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: '#about', start: 'top bottom', end: 'top 62%', scrub: true } });
  });
  mm.add('(max-width: 900px)', () => {
    gsap.utils.toArray('.frame .copy').forEach((c) => {
      revealCopy(c, { scrollTrigger: { trigger: c, start: 'top 80%', once: true } });
      if (bars === 'none') gsap.to(c, { autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: c, start: 'top 24%', end: 'top 11%', scrub: true } });
    });
  });

  // ---------- the rest ----------
  if (rest === 'caption') {
    // each scene's subtitle follows the scroll: lines rise in as the scene arrives, hold while it is
    // read, and drift out as it leaves. Scrubbed, so it moves with the smooth scroll, never on a timer.
    const scenes = gsap.utils.toArray('.scene');
    scenes.forEach((scene, i) => {
      const last = i === scenes.length - 1;
      const cap = scene.querySelector('.cap');
      show(cap);
      const lines = [];
      cap.querySelectorAll('.lines').forEach((el) => lines.push(...SplitText.create(el, { type: 'lines' }).lines));
      const still = cap.querySelector('.still');
      const items = still ? [still, ...lines] : lines;
      gsap.set(items, { willChange: 'transform, opacity' });
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
        trigger: scene, start: 'top 85%', end: last ? 'bottom bottom' : 'bottom 80%', scrub: 1.2 } });
      tl.fromTo(items, { autoAlpha: 0, yPercent: 40 }, { autoAlpha: 1, yPercent: 0, duration: 0.3, stagger: 0.04, ease: 'power2.out' }, 0);
      if (!last) tl.to({}, { duration: 0.5 })
                   .to(items, { autoAlpha: 0, yPercent: -30, duration: 0.25, stagger: 0.02, ease: 'power1.in' });
      else tl.to({}, { duration: 0.4 });
    });
    return;
  }

  const centered = rest === 'centered';
  const photo = document.querySelector('.photo');
  show(photo);
  if (centered) {
    gsap.fromTo(photo, { clipPath: 'circle(0% at 50% 50%)', scale: 1.2 }, { clipPath: 'circle(50% at 50% 50%)', scale: 1, duration: 1.8, ease: 'expo.inOut',
      scrollTrigger: { trigger: photo, start: 'top 85%', once: true } });
  } else {
    gsap.fromTo(photo, { clipPath: 'inset(0% 100% 0% 0% round 20px)' }, { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.6, ease: 'expo.inOut',
      scrollTrigger: { trigger: photo, start: 'top 80%', once: true } });
    gsap.from(photo.querySelector('img'), { scale: 1.3, duration: 2.2, ease: E, scrollTrigger: { trigger: photo, start: 'top 80%', once: true } });
  }
  document.querySelectorAll('.statement, .say, .mail').forEach((el) => {
    show(el);
    const s = SplitText.create(el, { type: el.matches('.mail') ? 'chars' : 'words' });
    const parts = el.matches('.mail') ? s.chars : s.words;
    gsap.from(parts, { autoAlpha: 0, filter: 'blur(8px)', y: 16, duration: 1.3, ease: E,
      stagger: { each: el.matches('.mail') ? 0.02 : 0.025, from: centered ? 'center' : 'start' },
      scrollTrigger: { trigger: el, start: 'clamp(top 92%)', once: true } });
  });
  const restEls = gsap.utils.toArray('main [data-a]').filter((el) => !el.closest('.hero') && !el.matches('.photo, .statement, .say, .mail'));
  gsap.set(restEls, { autoAlpha: 0, y: 28 });
  ScrollTrigger.batch(restEls, { start: 'clamp(top 92%)', once: true,
    onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: 1.2, ease: E, stagger: 0.1, overwrite: true }) });
});
