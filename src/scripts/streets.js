/* Walking time from one corner of Colombo, over the real street network. Streets lift as the walk
   reaches them, so near places stand high and the edge of the walk lies on the ground.
   Street data (c) OpenStreetMap contributors, ODbL. */
import { context, program, fit, whileVisible } from './gl.js';

const VS = `
in vec2 aA,aB; in vec2 aT; uniform vec2 uRes,uC; uniform float uTime,uTilt,uTurn,uScale,uLift,uW,uD; uniform vec2 uClear; uniform vec4 uSink; out float vT,vS,vA;
vec4 pr(vec2 p,float t){
  float z=max(0.,uTime-t); z=z*z/(z+1.4)*uLift;
  float c=cos(uTurn),s=sin(uTurn); p=mat2(c,s,-s,c)*p;
  float ct=cos(uTilt),st=sin(uTilt); vec3 q=vec3(p.x,p.y*ct-z*st,p.y*st+z*ct);
  float w=1.-q.z/9000.; return vec4((uC+q.xy*uScale/w),w,1.);
}
void main(){
  int v=gl_VertexID; float e=float(v&1), sd=(v==0||v==1||v==5)?-1.:1.; e=(v==1||v==3||v==4)?1.:0.; sd=(v==0||v==1||v==4)?-1.:1.;
  vec4 a=pr(aA,aT.x),b=pr(aB,aT.y); vec2 d=b.xy-a.xy; float L=max(length(d),.001); vec2 n=vec2(-d.y,d.x)/L;
  vT=mix(aT.x,aT.y,e); float on=step(min(aT.x,aT.y),uTime);
  float wd=mix(.5,uW*mix(1.5,.8,clamp(vT/15.,0.,1.)),on)+.5/uD; vS=sd;
  vec2 p=mix(a.xy,b.xy,e)+n*sd*wd+d/L*(e*2.-1.)*.3;
  vA=mix(smoothstep(uClear.x,uClear.y,p.x)*smoothstep(uSink.x,uSink.y,p.y)*(1.-smoothstep(uSink.z,uSink.w,p.y)),1.,on);
  gl_Position=vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,0.,1.);
}`;
const FS = `
in float vT,vS,vA; uniform float uTime,uBaseA; uniform vec3 uInk,uNear,uFar; out vec4 o;
void main(){
  float on=smoothstep(uTime+.02,uTime-.02,vT), f=smoothstep(1.,.55,abs(vS));
  vec3 c=mix(uNear,uFar,smoothstep(.5,14.,vT)); float a=mix(uBaseA*vA,.94,on)*f; o=vec4(mix(uInk,c,on)*a,a);
}`;

let cache;
export const network = () => (cache ||= fetch('/data/streets.json').then((r) => r.json()).then(([pts, edges]) => {
  const g = pts.map(() => []); edges.forEach(([a, b, d]) => { g[a].push([b, d]); g[b].push([a, d]); });
  return { pts, edges, g };
}));
function arrivals({ g }, from) {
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

export async function streets(canvas, { centre = [0.62, 0.56], fitTo = [3300, 2450], clear = [0, 0], sink = [-2, -1, 2, 3] } = {}) {
  const gl = context(canvas, { premultipliedAlpha: true, antialias: true }); if (!gl) return null;
  const net = await network(), { pts, edges } = net, pr = program(gl, VS, FS), u = pr.u;
  const segs = []; edges.forEach(([a, b, d, mid], e) => { const ch = [pts[a], ...mid, pts[b]]; const l = ch.slice(1).map((q, i) => Math.hypot(q[0] - ch[i][0], q[1] - ch[i][1])), S = l.reduce((x, y) => x + y, 0) || 1; let s = 0; l.forEach((x, i) => { if (x) { segs.push([ch[i], ch[i + 1], a, b, s / S * d, (s + x) / S * d, d]); } s += x; }); });
  const pos = new Float32Array(segs.length * 4), tm = new Float32Array(segs.length * 2); segs.forEach(([a, b], i) => pos.set([a[0], a[1], b[0], b[1]], i * 4));
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const P = gl.createBuffer(), Q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, P); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
  for (const [n, o] of [['aA', 0], ['aB', 8]]) { const l = gl.getAttribLocation(pr.p, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 16, o); gl.vertexAttribDivisor(l, 1); }
  gl.bindBuffer(gl.ARRAY_BUFFER, Q); gl.bufferData(gl.ARRAY_BUFFER, tm, gl.DYNAMIC_DRAW);
  { const l = gl.getAttribLocation(pr.p, 'aT'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 8, 0); gl.vertexAttribDivisor(l, 1); }
  const st = { time: 0, tilt: 0, turn: 0, boost: 1, origin: nearest(net, 0, 0), dirty: true, onplace: null }; let v = {};
  const from = (node) => {
    st.origin = node; const D = arrivals(net, node), far = 9e3;
    segs.forEach(([, , a, b, s0, s1, d], i) => { tm[i * 2] = Math.min(D[a] + s0, D[b] + d - s0, far) / 80; tm[i * 2 + 1] = Math.min(D[a] + s1, D[b] + d - s1, far) / 80; });
    gl.bindBuffer(gl.ARRAY_BUFFER, Q); gl.bufferSubData(gl.ARRAY_BUFFER, 0, tm); st.dirty = true;
  };
  from(st.origin);
  let key = '';
  whileVisible(canvas, () => {
    const f = fit(canvas, 2), k = [f.w, f.h, st.time, st.boost, st.tilt, st.turn].join(); if (k === key && !st.dirty) return; key = k; st.dirty = false;
    const T = st.time * st.boost, sc = Math.min(f.w * (small(f) ? 1.08 : 0.82) / fitTo[0], f.h * 0.9 / fitTo[1]);
    v = { sc, cx: f.w * (small(f) ? 0.5 : centre[0]), cy: f.h * centre[1] };
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(pr.p); gl.bindVertexArray(vao);
    gl.uniform2f(u('uRes'), f.w, f.h); gl.uniform2f(u('uC'), v.cx, v.cy); gl.uniform1f(u('uD'), f.d); gl.uniform1f(u('uTime'), T); gl.uniform1f(u('uTilt'), st.tilt); gl.uniform1f(u('uTurn'), st.turn);
    gl.uniform1f(u('uScale'), sc); gl.uniform1f(u('uLift'), 84); gl.uniform1f(u('uW'), f.w < 760 ? 0.6 : 0.95); gl.uniform1f(u('uBaseA'), 0.2); gl.uniform2f(u('uClear'), f.w * clear[0] - 1, f.w * clear[1]); gl.uniform4fv(u('uSink'), sink.map((s) => s * f.h));
    gl.uniform3f(u('uInk'), 0.08, 0.1, 0.08); gl.uniform3f(u('uNear'), 0.784, 0.314, 0.169); gl.uniform3f(u('uFar'), 0.24, 0.3, 0.245);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, segs.length);
  });
  /* Choose another starting corner. */
  canvas.addEventListener('click', (e) => {
    const b = canvas.getBoundingClientRect(); let x = (e.clientX - b.left - v.cx) / v.sc, y = (e.clientY - b.top - v.cy) / v.sc;
    y /= Math.cos(st.tilt) || 1; const c = Math.cos(st.turn), s = Math.sin(st.turn); from(nearest(net, c * x + s * y, -s * x + c * y)); st.onplace && st.onplace();
  });
  return { st, from, net };
}
const small = (f) => f.w < 760;
