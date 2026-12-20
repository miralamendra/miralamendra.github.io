/* The year as five arcs: how much of this year, month, day, hour and minute has gone, on the visitor's own clock. */
import { program, strips, line } from './gl.js';
const ARCS = 5, LINES = 16, SEG = 96, VS = `
in vec2 q; uniform vec2 C, V; uniform float R, T, px, show; uniform vec3 M; uniform float fr[5]; out float side, wide, al; out vec3 tint;
vec3 at(float i, float s, out float lit) {
  float k = floor(i / ${LINES}.), j = i - k * ${LINES}., r = .985 - k * .093, a, z;
  if (j > 14.5) { a = -1.5708 + 5.6 * s; lit = .16; return vec3(r * vec2(cos(a), sin(a)), .28); } /* the track */
  a = -1.5708 + 5.6 * fr[int(k)] * s; float v = j / 14. * 2. - 1., h = a * 1.5 + T * (.3 + k * .09) + k * 1.3; r += v * .031 * cos(h); z = v * sin(h) * .72 - .1; lit = mix(.8, 1.5, s * s); return vec3(r * vec2(cos(a), sin(a)), z);
}
void main() {
  float i = q.x, s = floor(q.y / 2.) / ${SEG}., e = 1. / ${SEG}., l, k; side = mod(q.y, 2.) * 2. - 1.; vec3 p = at(i, s, l), a = at(i, max(0., s - e), k), b = at(i, min(1., s + e), k);
  float z = p.z * show - (1. - show) * .9; vec2 t = normalize(b.xy - a.xy + 1e-6), n = vec2(-t.y, t.x), o = C + p.xy * R * (1. + z * .02) * mix(.94, 1., show), m = o - M.xy; o += m * exp(-dot(m, m) / 6000.) * M.z * .16;
  float w = .62 + pow(abs(z - .28), 1.6) * 2.5, near = smoothstep(-1.05, .7, z); wide = w; al = mix(.1, .86, near * near) * (.62 / w) * 1.25 * l * show;
  tint = mix(vec3(.56, .68, .86), vec3(1., .93, .86), smoothstep(-.8, .3, z)); side *= w + 1.2 / px; o += n * side; gl_Position = vec4((o / V * 2. - 1.) * vec2(1, -1), 0, 1);
}`;
export function arcs(gl) {
  const { p, u } = program(gl, VS, line('.6')), draw = strips(gl, p, ARCS * LINES, SEG);
  return (T, show, fr, S, m, d) => { gl.useProgram(p); gl.uniform2f(u('C'), S.cx, S.cy); gl.uniform2f(u('V'), S.W, S.H); gl.uniform1f(u('R'), S.R); gl.uniform1f(u('T'), T); gl.uniform1f(u('px'), d); gl.uniform1f(u('show'), show); gl.uniform3f(u('M'), m.x, m.y, m.k); gl.uniform1fv(u('fr'), fr); draw(); };
}
const day = (y, m, d) => Date.UTC(y, m, d) / 864e5;
/* A full turn runs back to the start within the first second */
const back = (v, n) => Math.max(v / n, Math.pow(1 - Math.min(1, v / 0.9), 3));
export function moment() {
  const n = new Date(), y = n.getFullYear(), m = n.getMonth(), len = day(y + 1, 0, 1) - day(y, 0, 1), at = day(y, m, n.getDate()) - day(y, 0, 1), sec = n.getHours() * 3600 + n.getMinutes() * 60 + n.getSeconds() + n.getMilliseconds() / 1000, f = sec / 86400;
  return { y, index: day(y, 0, 1) + at + 1, part: (at + f) / len, left: len - at - 1, rest: 86400 - sec, fr: [(at + f) / len, (n.getDate() - 1 + f) / (day(y, m + 1, 1) - day(y, m, 1)), f, back(sec % 3600, 3600), back(sec % 60, 60)] };
}
