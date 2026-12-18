/* The homepage. Each section is a tall track with one pinned screen; scrolling plays it. */
import { gsap, ScrollTrigger, lines, refreshTone } from './site.js';
import { motionOK, near } from './gl.js';
import { lake } from './lake.js';
import { crossing } from './film.js';
import { streets } from './streets.js';
import { growth, forest } from './dots.js';

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const root = document.documentElement;
const track = (trigger, extra) => ({ trigger, start: 'top top', end: 'bottom bottom', scrub: true, ...extra });
const clamp = (x) => Math.min(1, Math.max(0, x));

/* Text inside a pinned screen: in at one point of the timeline, and out again at another. */
function say(tl, el, at, out) {
  const own = el.matches('p'), s = motionOK ? lines(own ? el : el.querySelectorAll('h3,p')) : null, link = el.querySelector('.link');
  tl.set(el, { visibility: 'visible' }, at);
  if (s) tl.from(s.lines, { yPercent: 115, duration: 0.07, stagger: 0.012, ease: 'power3.out' }, at);
  else tl.from(el, { opacity: 0, duration: 0.03 }, at);
  if (link) tl.from(link, { opacity: 0, duration: 0.05 }, at + 0.05);
  if (out) tl.to(el, { autoAlpha: 0, duration: 0.04, ease: 'none' }, out);
}

document.fonts.ready.then(() => {
  /* 1 Lake: moonlight to dawn */
  const L = lake($('#lake'), { name: $('.lake h1').textContent.trim() }), hero = $('.lake');
  if (!L) root.classList.remove('gl');
  else if (motionOK) L.ready.then(() => gsap.to(L.st, { rise: 1, duration: 2.1, ease: 'expo.out', delay: 0.15 }));
  if (motionOK) gsap.from('.lake .who span', { autoAlpha: 0, y: 14, duration: 1.2, stagger: 0.1, delay: 1 });
  {
    const tl = gsap.timeline({ scrollTrigger: track(hero, {
      onUpdate: (s) => { hero.dataset.tone = s.progress > 0.42 ? 'light' : 'dark'; document.body.classList.toggle('past', s.progress > 0.5); refreshTone(); },
      onLeave: () => document.body.classList.add('past'),
    }), defaults: { ease: 'none' } });
    tl.to('.lake .who', { autoAlpha: 0, duration: 0.1 }, 0.06);
    if (L) tl.to(L.st, { dawn: 1, duration: 0.68 }, 0.04);
    say(tl, $('.lake .say'), 0.66);
    tl.set({}, {}, 1);
  }

  /* The maps are small files: fetch them before the long films ask for the line. */
  setTimeout(() => ['growth.png', 'forest.png', 'streets.json'].forEach((f) => fetch('/data/' + f, { priority: 'high' }).catch(() => {})), 1200);

  /* 2 Streets */
  near($('.walk'), async () => {
    const S = await streets($('#streets'), innerWidth > 900 ? { centre: [0.64, 0.6], clear: [0.3, 0.46] } : { centre: [0.5, 0.45], sink: [0.2, 0.27, 0.55, 0.63] });
    if (!S) return;
    gsap.timeline({ scrollTrigger: track('.walk', { start: 'top 45%' }), defaults: { ease: 'none' } })
      .to(S.st, { time: 15, duration: 0.8, ease: 'sine.inOut' }, 0.02)
      .to(S.st, { tilt: 0.98, duration: 0.62, ease: 'sine.inOut' }, 0.2)
      .to(S.st, { turn: -0.42, duration: 0.95 }, 0.05);
    if (motionOK) S.st.onplace = () => gsap.fromTo(S.st, { boost: 0 }, { boost: 1, duration: 1.5, ease: 'power2.out', overwrite: 'auto' });
  });

  /* 3 Market: plan, then volume, then the place itself */
  {
    const tl = gsap.timeline({ scrollTrigger: track('.market', { onUpdate: (s) => { $('.market').dataset.tone = s.progress > 0.83 ? 'dark' : 'light'; refreshTone(); } }), defaults: { ease: 'none' } });
    tl.fromTo('#axon', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.3 }, 0.12)
      .fromTo('#built', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.32 }, 0.52)
      .fromTo('#built img', { scale: 1.12 }, { scale: 1, duration: 0.48 }, 0.52);
    say(tl, $('.market .onpic'), 0.82);
    tl.set({}, {}, 1);
  }

  /* 4 Growth */
  near($('.grow'), async () => {
    const G = await growth($('#growth')), steps = $$('.grow .steps>div');
    const tl = gsap.timeline({ scrollTrigger: track('.grow'), defaults: { ease: 'none' } });
    if (G) tl.to(G, { grow: 1, duration: 0.36 }, 0.12).to(G, { sim: 1, duration: 0.2 }, 0.62);
    tl.to(steps[0], { autoAlpha: 0, duration: 0.03 }, 0.14);
    say(tl, steps[1], 0.2, 0.6);
    say(tl, steps[2], 0.66);
    tl.set({}, {}, 1);
    ScrollTrigger.refresh();
  });

  /* 5 The crossing: the herd at first light, then the paddy into night */
  {
    const C = crossing($('#crossing'), $('.cross h2').textContent.trim()), tl = gsap.timeline({ scrollTrigger: track('.cross'), defaults: { ease: 'none' } });
    if (C) {
      ScrollTrigger.create({ trigger: '.cross', start: 'top bottom', end: 'bottom bottom', onUpdate: (s) => { C.herd = clamp(s.progress / 0.56); C.dusk = clamp((s.progress - 0.46) / 0.5); } });
      tl.to(C, { mix: 1, duration: 0.14 }, 0.42).to(C, { fade: 1, duration: 0.07 }, 0.93);
    } else root.classList.remove('gl');
    say(tl, $('.cross .say'), 0.74, 0.93);
    tl.set({}, {}, 1);
  }

  /* 6 Forest */
  near($('.trees'), async () => {
    const F = await forest($('#forest')), cols = $$('.year .col');
    const roll = (y) => cols.forEach((c, i) => { c.firstElementChild.style.transform = `translateY(${-0.131 - (i < 2 ? clamp(y - 7) : y)}em)`; });
    const step = { y: 0 }; let shown = 0;
    ScrollTrigger.create(track('.trees', { onUpdate: (s) => {
      const y = clamp((s.progress - 0.06) / 0.84) * 9, n = Math.min(9, Math.floor(y + 0.35));
      if (F) F.year = y;
      if (n !== shown) { shown = n; gsap.to(step, { y: n, duration: motionOK ? 0.6 : 0, ease: 'power3.out', overwrite: true, onUpdate: () => roll(step.y) }); }
    } }));
    ScrollTrigger.refresh();
  }, '700%');

  /* 7 More work: the picture follows the pointer down the list */
  {
    const imgs = $$('.more .view img'); let z = 1, now = 0;
    $$('.more li a').forEach((a, i) => {
      const show = () => {
        if (i === now) return; now = i;
        gsap.set(imgs[i], { zIndex: ++z });
        gsap.fromTo(imgs[i], { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: motionOK ? 0.75 : 0, ease: 'expo.out', overwrite: true });
      };
      a.addEventListener('pointerenter', show); a.addEventListener('focus', show);
    });
  }

  /* 8 About */
  if (motionOK) gsap.fromTo('.about .face img', { scale: 1.14, yPercent: -3 }, { scale: 1, yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.about .face', start: 'top bottom', end: 'bottom 40%', scrub: true } });

  /* 9 Contact: the same water, at dawn */
  near($('.contact'), () => lake($('#shore'), { night: false, dawn: 1, top: 1, foot: 1 }));
});
