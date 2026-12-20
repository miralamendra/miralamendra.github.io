/* The street network of central Colombo and the shortest walk to every corner. (c) OpenStreetMap contributors, ODbL. */
let cache;
export const network = () => (cache ||= fetch('/data/streets.json').then((r) => r.json()).then(([pts, edges]) => {
  const g = pts.map(() => []); edges.forEach(([a, b, d]) => { g[a].push([b, d]); g[b].push([a, d]); });
  return { pts, edges, g };
}));
export function arrivals({ g }, from) {
  const D = new Float64Array(g.length).fill(Infinity), h = [[0, from]]; D[from] = 0;
  const up = (i) => { while (i) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } };
  const down = () => { let i = 0; for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < h.length && h[c][0] < h[m][0]) m = c; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m; } };
  while (h.length) {
    const [d, n] = h[0], z = h.pop(); if (h.length) { h[0] = z; down(); }
    if (d > D[n]) continue;
    for (const [m, c] of g[n]) if (d + c < D[m]) { D[m] = d + c; h.push([d + c, m]); up(h.length - 1); }
  }
  return D;
}
export const nearest = ({ pts }, x, y) => { let b = 0, B = Infinity; pts.forEach(([a, c], i) => { const d = (a - x) ** 2 + (c - y) ** 2; if (d < B) { B = d; b = i; } }); return b; };
