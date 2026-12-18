/* Small WebGL2 helpers shared by the lake, the films, the streets and the dot maps. */
export const motionOK = !matchMedia('(prefers-reduced-motion: reduce)').matches;
export const small = () => innerWidth < 760;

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
export const QUAD = `void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;

export function texture(gl, unit) {
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, t);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
  return { ready: false, set(src) {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); this.ready = true;
  } };
}
/* Size the drawing buffer to the element. Returns CSS size and whether it changed. */
export function fit(canvas, cap = 2) {
  const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio || 1, cap);
  const W = Math.round(w * d), H = Math.round(h * d), changed = canvas.width !== W || canvas.height !== H;
  if (changed) { canvas.width = W; canvas.height = H; }
  return { w, h, d, changed };
}
/* Run fn every frame, only while the element is on screen and the tab is visible. */
export function whileVisible(el, fn, margin = '10%') {
  let on = false, id = 0;
  const loop = (t) => { if (!on) return; fn(t / 1000); id = requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting === on) return;
    on = e.isIntersecting; cancelAnimationFrame(id);
    if (on) id = requestAnimationFrame(loop);
  }, { rootMargin: margin }).observe(el);
}
export const near = (el, fn, margin = '150%') => {
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: margin });
  io.observe(el);
};
/* Large type drawn to a canvas so it can stand behind things in a film. Letters are spaced by hand,
   because canvas letter-spacing is not available everywhere. */
export function drawType(cv, w, h, d, lines, { size, baseline, leading = 0.92, track = -0.045, x = 0, weight = 500 }) {
  cv.width = Math.round(w * d); cv.height = Math.round(h * d);
  const c = cv.getContext('2d');
  c.scale(d, d); c.font = `${weight} ${size}px "Inter Variable", Inter, sans-serif`; c.fillStyle = '#fff'; c.textBaseline = 'alphabetic';
  lines.forEach((line, n) => {
    const y = baseline - (lines.length - 1 - n) * size * leading;
    for (let i = 0; i < line.length; i++) c.fillText(line[i], x + c.measureText(line.slice(0, i + 1)).width - c.measureText(line[i]).width + i * track * size, y);
  });
}
export function typeWidth(line, track = -0.045, weight = 500) {
  const c = document.createElement('canvas').getContext('2d');
  c.font = `${weight} 100px "Inter Variable", Inter, sans-serif`;
  const a = c.measureText(line[0]).actualBoundingBoxLeft, m = c.measureText(line);
  return { w: (m.width + (line.length - 1) * track * 100) / 100, left: -a / 100 };
}
