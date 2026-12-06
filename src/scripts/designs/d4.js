/* Design 4 · Cinema: letterbox bars close in, then each scene's caption fades in line by line and out again. */
import { boot, show } from './common.js';

boot(({ gsap, ScrollTrigger, SplitText }) => {
  const E = 'power2.out';
  // opening: the bars slide in from the screen edges, then the titles appear
  gsap.from('.b-top', { yPercent: -100, duration: 1.6, ease: 'expo.inOut', delay: 0.2 });
  gsap.from('.b-bot', { yPercent: 100, duration: 1.6, ease: 'expo.inOut', delay: 0.2 });
  show(['.top', '.credit']);
  gsap.from(['.top', '.credit'], { autoAlpha: 0, duration: 1.4, ease: E, delay: 1.4 });

  // every caption: its lines appear one after another like subtitles; they leave as the scene ends
  gsap.utils.toArray('.scene').forEach((scene, si) => {
    const cap = scene.querySelector('.cap');
    show(cap);
    const lines = [];
    cap.querySelectorAll('.lines').forEach((el) => {
      const s = SplitText.create(el, { type: 'lines', linesClass: 'cl' });
      lines.push(...s.lines);
    });
    const still = cap.querySelector('.still');
    gsap.set(lines, { autoAlpha: 0, y: 10, filter: 'blur(4px)' });
    if (still) gsap.set(still, { autoAlpha: 0, scale: 1.08 });
    const tl = gsap.timeline({ paused: true });
    if (still) tl.to(still, { autoAlpha: 1, scale: 1, duration: 1.2, ease: E }, 0);
    tl.to(lines, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: E, stagger: 0.32 }, still ? 0.3 : 0);
    ScrollTrigger.create({
      trigger: scene, start: si === 0 ? 'top bottom' : 'top 45%', end: 'bottom 70%',
      onEnter: () => tl.timeScale(1).play(), onEnterBack: () => tl.timeScale(1).play(),
      onLeave: () => tl.timeScale(2.4).reverse(), onLeaveBack: () => tl.timeScale(2.4).reverse(),
    });
    if (si === 0) gsap.delayedCall(1.6, () => tl.play());
  });
});
