/* Small WebGL2 helpers shared by the two working maps. */
export const motionOK = !matchMedia('(prefers-reduced-motion: reduce)').matches;

export function context(canvas, opts = {}) {
  return canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'high-performance', ...opts });
}
export function program(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  const loc = {};
  return { p, u: (n) => (n in loc ? loc[n] : (loc[n] = gl.getUniformLocation(p, n))) };
}
/* Size the drawing buffer to the element. */
export function fit(canvas, cap = 2) {
  const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio || 1, cap);
  const W = Math.round(w * d), H = Math.round(h * d);
  if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
  return { w, h, d };
}
/* Run fn every frame, only while the element is on screen and the tab is visible. */
export function whileVisible(el, fn, margin = '10%') {
  let on = false, id = 0;
  const loop = (t) => { if (!on) return; fn(t / 1000); id = requestAnimationFrame(loop); };
  new IntersectionObserver((es) => {
    const e = es[es.length - 1]; if (e.isIntersecting === on) return;
    on = e.isIntersecting; cancelAnimationFrame(id);
    if (on) id = requestAnimationFrame(loop);
  }, { rootMargin: margin }).observe(el);
}
export const near = (el, fn, margin = '150%') => {
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: margin });
  io.observe(el);
};
