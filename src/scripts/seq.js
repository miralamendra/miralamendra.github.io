/* Maps that change in place: the same ground at different dates, hours or layers.
   A set plays while it is on screen. Choosing a step stops it there. */
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

for (const el of document.querySelectorAll('[data-seq]')) {
  const stacks = [...el.querySelectorAll('.stack')].map((s) => [...s.querySelectorAll('img')]), buttons = [...el.querySelectorAll('.years button')];
  const N = buttons.length, pace = +el.dataset.pace;
  let now = 0, timer = 0, seen = false, held = false;
  const ready = (i) => stacks.every((s) => s[i].complete && s[i].naturalWidth);
  const go = (i) => {
    const was = now; now = i; stacks.forEach((s) => s.forEach((img, j) => { img.classList.toggle('was', j === was && j !== i); img.classList.toggle('on', j === i); }));
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    el.querySelectorAll('.ramp[data-i]').forEach((r) => { r.hidden = +r.dataset.i !== i; });
  };
  const next = () => {
    clearTimeout(timer); if (!seen || held || still) return;
    timer = setTimeout(() => { const i = (now + 1) % N; if (ready(i)) go(i); next(); }, now === N - 1 ? pace * 1.6 : pace);
  };
  buttons.forEach((b, i) => b.addEventListener('click', () => { held = true; clearTimeout(timer); stacks.forEach((s) => { s[i].loading = 'eager'; }); go(i); }));
  new IntersectionObserver((es) => { const e = es[es.length - 1]; seen = e.isIntersecting; if (seen) stacks.flat().forEach((img) => { img.loading = 'eager'; }); next(); }, { threshold: 0.3 }).observe(el);
}
