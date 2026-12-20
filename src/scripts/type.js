/* Small labels change with a soft fade. Skipped when motion is reduced. */
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export function swap(el, text, ms = 420) {
  if (text !== undefined) el.textContent = text;
  if (!still) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: 'cubic-bezier(.16,1,.3,1)' });
}
