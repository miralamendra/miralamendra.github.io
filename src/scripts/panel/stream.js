/* One stream of lines falls from the top of the panel and closes into a ring around the words. */
import { program, strips, line } from './gl.js';
const N = 116, SEG = 210, VS = `
in vec2 q; uniform vec2 C, V; uniform float bend, R, top, T, boot, px, N; uniform vec4 A0, A1, B0, B1; uniform vec3 M; out float side, wide, al; out vec3 tint;
/* A = turn, twist, twists along the line, width of the ring. B = mean radius, wave, pull of the stream, quiet */
vec3 at(float u, float s, vec4 A, vec4 B) {
  float v = u * 2. - 1., th = -1.5708 - .16 + bend * exp(-s * 5.) + v * .2 * exp(-s * 6.) - A.x * pow(s, 1.28) * (1. + .03 * v), f = A.y + A.z * s + T * .13, w = smoothstep(.0, .3, s);
  float wob = sin(th * 3. + T * .31) * .55 + sin(th * 2. - T * .23 + 1.7) * .45, rho = R * (B.x + B.y * wob * w - v * A.w * cos(f) * mix(.75, 1., w)), r = rho + (top - rho) * exp(-s * 8.5);
  float z = v * sin(f) * .9 - smoothstep(.62, 1., s) * .9 + .1; vec2 p = C + r * vec2(cos(th), sin(th)) * (1. + z * .018);
  vec2 d = p - M.xy; p += d * exp(-dot(d, d) / 7000.) * M.z * .2; return vec3(p, z);
}
void main() {
  float u = (q.x + .5) / N, s = floor(q.y / 2.) / ${SEG}., e = 1.5 / ${SEG}.; side = mod(q.y, 2.) * 2. - 1.; vec4 A = mix(A0, A1, u), B = mix(B0, B1, u);
  vec3 p = at(u, s, A, B), a = at(u, max(0., s - e), A, B), b = at(u, min(1., s + e), A, B); vec2 t = normalize(b.xy - a.xy + 1e-5), n = vec2(-t.y, t.x);
  float z = p.z, blur = pow(abs(z - .28), 1.6) * 2.9 + .0, w = .62 + blur, near = smoothstep(-1.05, .85, z); wide = w; float half_ = w + 1.2 / px;
  vec2 k = (p.xy - C) / R; float lit = .42 + .58 * smoothstep(-1.05, .9, dot(k, normalize(vec2(-.55, -.84))));
  float grow = smoothstep(0., .05, boot * 1.12 - s - u * .1), ends = smoothstep(1., .72, s) * mix(.35, 1., smoothstep(-.02, .14, s));
  float fleck = .72 + .28 * sin(u * 61.) * sin(u * 23. + 1.); al = mix(.07, .8, near * near) * (.62 / w) * .92 * lit * grow * ends * fleck * mix(1., .62, B.w);
  tint = mix(vec3(.56, .68, .86), vec3(1., .93, .86), smoothstep(-.75, .35, z)); side *= half_; vec2 o = p.xy + n * side; gl_Position = vec4(o / V * 2. - 1., 0, 1) * vec4(1, -1, 1, 1);
}`;
/* The shape for each item: [turn, twist, twists along, width], [mean radius, wave, pull, quiet] */
const ST = [[[5.75, .55, 4.1, .185], [.8, .034, 0, 0]], [[5.95, 2.35, 4.7, .185], [.8, .034, 0, 0]], [[6.1, 1.2, 1.6, .035], [.985, 0, 0, 1]], [[5.6, 3.9, 5.3, .185], [.8, .04, 0, 0]]];

export function stream(gl, still) {
  const { p, u } = program(gl, VS, line('.95')), draw = strips(gl, p, N, SEG);
  /* Two sets of springs: the first lines lead, the last ones follow */
  const set = [5.2, 2.7].map((k) => ({ k, s: ST[0].map((r) => r.map((x) => ({ x, v: 0 }))) })); let out = still ? 1 : 0;
  return (T, dt, i, S, m, d) => {
    const year = i === 2; out = still ? +!year : Math.max(0, Math.min(1, out + (year ? -dt / 0.9 : dt / 2.2)));
    for (const g of set) g.s.forEach((r, a) => r.forEach((s, b) => { const to = ST[i][a][b], n = Math.max(1, Math.ceil(dt / 0.012)); if (still) { s.x = to; return; } for (let z = 0; z < n; z++) { s.v += ((to - s.x) * g.k * g.k - s.v * g.k * 1.85) * dt / n; s.x += s.v * dt / n; } }));
    if (!out) return; const v = (a, b) => set[a].s[b].map((s) => s.x), rise = year ? out * out : 1 - Math.pow(1 - out, 2.4);
    gl.useProgram(p); gl.uniform2f(u('C'), S.cx, S.cy); gl.uniform2f(u('V'), S.W, S.H); gl.uniform1f(u('R'), S.R); gl.uniform1f(u('bend'), S.small ? Math.max(0.58, Math.min(0.76, 0.6 + (360 - S.w) * 0.002)) : S.w < 420 ? 0.24 : 0.14); gl.uniform1f(u('top'), S.cy + 80);
    gl.uniform1f(u('T'), T); gl.uniform1f(u('boot'), still ? 2 : 1.25 * rise); gl.uniform1f(u('px'), d); gl.uniform1f(u('N'), N); gl.uniform3f(u('M'), m.x, m.y, m.k);
    gl.uniform4f(u('A0'), ...v(0, 0)); gl.uniform4f(u('A1'), ...v(1, 0)); gl.uniform4f(u('B0'), ...v(0, 1)); gl.uniform4f(u('B1'), ...v(1, 1)); draw();
  };
}
