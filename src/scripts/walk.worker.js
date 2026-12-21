/* Works out where every dot walks and where it lands, away from the page so nothing stutters. Streets (c) OpenStreetMap contributors, ODbL. */
import { arrivals, nearest } from './network.js';
const CX = 950, CY = 330; /* the middle of the part of Colombo that fills a window, in metres */
const seed = (s) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* Same count in every column: a smooth pairing of two clouds, so neighbours stay neighbours all the way */
const M = 262144, by = (ids, v, lo, hi) => { const n = ids.length, k = new Float64Array(n), z = 16777215 / (hi - lo); for (let i = 0; i < n; i++) k[i] = Math.max(0, Math.min(16777215, Math.floor((v[ids[i]] - lo) * z))) * M + ids[i]; k.sort(); for (let i = 0; i < n; i++) ids[i] = k[i] % M; return ids; };
const order = (N, x, y, W, H) => { const id = by(Uint32Array.from({ length: N }, (_, i) => i), x, -2 * W, 3 * W), n = Math.round(Math.sqrt(N)); for (let c = 0; c < n; c++) by(id.subarray(Math.floor(c * N / n), Math.floor((c + 1) * N / n)), y, -2 * H, 3 * H); return id; };
/* Takes the corners off a street, its two ends stay */
const round = (p) => { if (p.length < 3) return p; const o = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const [a, b] = p[i], [c, d] = p[i + 1]; if (i) o.push([a * .75 + c * .25, b * .75 + d * .25]); if (i < p.length - 2) o.push([a * .25 + c * .75, b * .25 + d * .75]); } o.push(p[p.length - 1]); return o; };
onmessage = ({ data: { text, W, H, N, cells } }) => {
  const [P, E] = JSON.parse(text), pts = [], g = [], edges = [];
  for (let i = 0, x = 0, y = 0; i < P.length; i += 2) { pts.push([x += P[i], y += P[i + 1]]); g.push([]); }
  for (let i = 0, a = 0; i < E.length;) { a += E[i++]; const b = a + E[i++], k = E[i++] / 99; let p = [pts[a]]; let [x, y] = pts[a]; for (let n = E[i++]; n--;) p.push([x += E[i++], y += E[i++]]); p.push(pts[b]); for (let n = 2; n--;) p = round(p); const l = [0]; for (let k = 1; k < p.length; k++) l.push(l[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1])); const L = Math.max(1, l[l.length - 1]); g[a].push([b, L]); g[b].push([a, L]); edges.push({ a, b, p, l, L, k }); }
  const D = arrivals({ g }, nearest({ pts }, CX, CY)), q = Math.max(W / 3250, H / (W < H ? 2500 : 2050)), out = pts.map(() => []), sum = []; let s = 0;
  for (const e of edges) { if (D[e.a] > D[e.b]) { [e.a, e.b] = [e.b, e.a]; e.p.reverse(); e.l = e.l.map((x) => e.L - x).reverse(); } e.d = D[e.a]; e.to = e.b; out[e.a].push(e); }
  /* How busy a street is comes with the file. Busy ones are wider and hold more dots. */
  const r = seed(7), wide = (k) => 1.1 + 5.2 * k * k; for (const e of edges) { e.ph = r(); const [x, y] = e.p[e.p.length >> 1], out = W < H && (Math.abs(x - CX) * q > W * .8 || Math.abs(y - CY) * q > H * .8); /* on an upright screen most of the city lies outside it */ sum.push(s += e.L * (.9 + 2.4 * e.k * e.k) * (out ? .12 : 1)); }
  const far = Math.hypot(W / q, H / q) * .62, pt = (e, x) => { let i = 1; while (i < e.l.length - 1 && e.l[i] < x) i++; const k = Math.min(1, (x - e.l[i - 1]) / (e.l[i] - e.l[i - 1] || 1)), a = e.p[i - 1], b = e.p[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  const A = new Float32Array(N * 16), sx = new Float32Array(N), sy = new Float32Array(N), tx = new Float32Array(N), ty = new Float32Array(N), T = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const v = r() * s; let lo = 0, hi = edges.length - 1; while (lo < hi) { const m = lo + hi >> 1; sum[m] < v ? lo = m + 1 : hi = m; }
    const e = edges[lo], x = r() * e.L; const d = (e.d + x) / far, w = wide(e.k) * Math.pow(r(), .7), an = r() * 6.283, ox = Math.cos(an) * w, oy = Math.sin(an) * w, o = i * 16;
    A[o + 8] = e.k; A[o + 9] = e.ph;
    /* It glides along its own street, least near the two ends, so every street stays evenly full from junction to junction */
    const step = Math.min(14, e.L * .06) * Math.sin(Math.PI * x / e.L); for (let j = 0; j < 4; j++) { const [X, Y] = pt(e, x + step * (j - 1.5)); A[o + j * 2] = (X - CX + ox) * q; A[o + j * 2 + 1] = (Y - CY + oy) * q; }
    A[o + 10] = d; A[o + 11] = r(); sx[i] = A[o + 6]; sy[i] = A[o + 7];
  }
  const area = cells.reduce((a, c) => a + c.w * c.h, 0); let i = 0;
  cells.forEach((c, l) => { const n = l === cells.length - 1 ? N - i : Math.round(N * c.w * c.h / area); for (let j = 0; j < n; j++, i++) { const u = (.5 + j * .7548776662) % 1, v = (.5 + j * .5698402909) % 1; T[i * 3] = u; T[i * 3 + 1] = v; T[i * 3 + 2] = l; tx[i] = c.x + (u - .5) * c.w; ty[i] = c.y + (v - .5) * c.h; } });
  const a = order(N, sx, sy, W, H), b = order(N, tx, ty, W, H); for (let k = 0; k < N; k++) { const o = a[k] * 16 + 12, m = b[k] * 3; A[o] = T[m]; A[o + 1] = T[m + 1]; A[o + 2] = T[m + 2]; A[o + 3] = r(); }
  /* The streets themselves, as short solid pieces with round ends */
  const S = []; for (const e of edges) for (let k = 1; k < e.p.length; k++) { const [a, b] = e.p[k - 1], [c, d] = e.p[k]; S.push((a - CX) * q, (b - CY) * q, (c - CX) * q, (d - CY) * q, (e.d + e.l[k - 1]) / far, (e.d + e.l[k]) / far, e.k, Math.max(.7, wide(e.k) * q)); }
  const R = new Float32Array(S); postMessage([A, R], [A.buffer, R.buffer]);
};
