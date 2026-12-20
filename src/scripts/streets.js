/* Walking time from one corner of Colombo, over the real street network. The map stays flat: colour
   alone says how far you get. Street data (c) OpenStreetMap contributors, ODbL. */
import { context, program, fit, whileVisible } from './gl.js';
import { network, arrivals, nearest } from './network.js';

const VS = `
in vec2 aA,aB; in vec2 aT; uniform vec2 uRes; uniform float uTime,uScale,uD; out float vT,vS;
void main(){
  int v=gl_VertexID; float e=(v==1||v==3||v==4)?1.:0., sd=(v==0||v==1||v==4)?-1.:1.;
  vec2 a=uRes*.5+aA*uScale, b=uRes*.5+aB*uScale, d=b-a; float L=max(length(d),.001); vec2 n=vec2(-d.y,d.x)/L;
  vT=mix(aT.x,aT.y,e); float m=min(aT.x,aT.y), on=step(m,uTime), w=mix(.55,m<5.?1.9:m<10.?1.6:1.4,on)*clamp(uScale/.32,.6,1.15)+.5/uD; vS=sd;
  vec2 p=mix(a,b,e)+n*sd*w+d/L*(e*2.-1.)*.4; gl_Position=vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,0.,1.);
}`;
const FS = `
in float vT,vS; uniform float uTime; out vec4 o;
void main(){
  float on=smoothstep(uTime+.02,uTime-.02,vT), f=smoothstep(1.,.5,abs(vS));
  vec3 c=mix(vec3(1.,.753,.302),vec3(1.,.373,.18),smoothstep(3.,8.5,vT)); c=mix(c,vec3(.878,.129,.541),smoothstep(8.5,14.,vT));
  o=vec4(mix(vec3(.2,.24,.52),c,on),1.)*f;
}`;

export async function streets(canvas) {
  const gl = context(canvas, { premultipliedAlpha: true, antialias: true }); if (!gl) return null;
  const net = await network(), { pts, edges } = net, pr = program(gl, VS, FS), u = pr.u;
  const segs = []; edges.forEach(([a, b, d, mid]) => { const ch = [pts[a], ...mid, pts[b]], l = ch.slice(1).map((q, i) => Math.hypot(q[0] - ch[i][0], q[1] - ch[i][1])), S = l.reduce((x, y) => x + y, 0) || 1; let s = 0; l.forEach((x, i) => { if (x) segs.push([ch[i], ch[i + 1], a, b, s / S * d, (s + x) / S * d, d]); s += x; }); });
  const pos = new Float32Array(segs.length * 4), tm = new Float32Array(segs.length * 2); segs.forEach(([a, b], i) => pos.set([a[0], a[1], b[0], b[1]], i * 4));
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const P = gl.createBuffer(), Q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, P); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
  for (const [n, o] of [['aA', 0], ['aB', 8]]) { const l = gl.getAttribLocation(pr.p, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 16, o); gl.vertexAttribDivisor(l, 1); }
  gl.bindBuffer(gl.ARRAY_BUFFER, Q); gl.bufferData(gl.ARRAY_BUFFER, tm, gl.DYNAMIC_DRAW);
  { const l = gl.getAttribLocation(pr.p, 'aT'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 8, 0); gl.vertexAttribDivisor(l, 1); }
  const st = { time: 0, dirty: true, at: null, onplace: null, onmove: null }; let sc = 1, key = '';
  const from = (node) => {
    const D = arrivals(net, node), far = 9e3; st.at = pts[node];
    segs.forEach(([, , a, b, s0, s1, d], i) => { tm[i * 2] = Math.min(D[a] + s0, D[b] + d - s0, far) / 80; tm[i * 2 + 1] = Math.min(D[a] + s1, D[b] + d - s1, far) / 80; });
    gl.bindBuffer(gl.ARRAY_BUFFER, Q); gl.bufferSubData(gl.ARRAY_BUFFER, 0, tm); st.dirty = true;
  };
  from(nearest(net, 0, 0));
  whileVisible(canvas, () => {
    const f = fit(canvas, 2), k = [f.w, f.h, f.d, st.time].join(); if (k === key && !st.dirty) return; key = k; st.dirty = false;
    sc = Math.max(f.w / 5200, Math.min(f.h / 3000, f.w / 2700)); /* the fifteen-minute walk always fits */
    if (st.at && st.onmove) st.onmove(f.w / 2 + st.at[0] * sc, f.h / 2 + st.at[1] * sc);
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(pr.p); gl.bindVertexArray(vao);
    gl.uniform2f(u('uRes'), f.w, f.h); gl.uniform1f(u('uD'), f.d); gl.uniform1f(u('uTime'), st.time); gl.uniform1f(u('uScale'), sc);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, segs.length);
  });
  /* Choose another starting corner. */
  canvas.addEventListener('click', (e) => {
    const b = canvas.getBoundingClientRect(); from(nearest(net, (e.clientX - b.left - b.width / 2) / sc, (e.clientY - b.top - b.height / 2) / sc)); st.onplace && st.onplace();
  });
  return st;
}
