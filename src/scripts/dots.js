/* Maps drawn as dots, straight from the study rasters. */
import { context, program, fit, whileVisible } from './gl.js';

const kept = {};
export const load = (src) => (kept[src] ||= fetch(src, { priority: 'high' }).then((r) => r.blob()).then((b) => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).then((i) => {
  const c = document.createElement('canvas'); c.width = i.width; c.height = i.height;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0);
  return { w: i.width, h: i.height, d: x.getImageData(0, 0, i.width, i.height).data };
}));

// One dot covers this many pixels of the study raster; coarser on phones so a dot is never a hairline.
const STEP = innerWidth < 900 ? 4 : 3;
const GRID = `uniform vec2 uRes; uniform vec3 uGrid; uniform float uD;
  void place(vec2 c,float size){ /* whole device pixels only, so the grid never shimmers */
    float P=uGrid.z; vec2 o=floor((uRes*uD-uGrid.xy*P)*.5); size=max(1.,floor(size+.5)); vec2 p=o+c*P+floor((P-size)*.5)+size*.5;
    gl_PointSize=size; gl_Position=vec4(p.x/(uRes.x*uD)*2.-1.,1.-p.y/(uRes.y*uD)*2.,0.,1.);
  }`;

function dots(canvas, data, n, cells, vs, set, size) {
  const gl = context(canvas, { premultipliedAlpha: true }); if (!gl) return null;
  const pr = program(gl, GRID + vs, `in vec4 vC; out vec4 o; void main(){o=vec4(vC.rgb*vC.a,vC.a);}`), u = pr.u;
  const b = gl.createBuffer(); gl.bindVertexArray(gl.createVertexArray()); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  for (const [k, c, o] of [['aP', 4, 0], ['aQ', 4, 16]]) { const l = gl.getAttribLocation(pr.p, k); if (l < 0) continue; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, gl.FLOAT, false, 32, o); }
  let key = '';
  whileVisible(canvas, () => {
    const f = fit(canvas, 2), k = f.w + '|' + f.h + '|' + size(); if (k === key) return; key = k;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(pr.p); gl.uniform2f(u('uRes'), f.w, f.h); gl.uniform1f(u('uD'), f.d); gl.uniform3f(u('uGrid'), cells[0], cells[1], Math.max(1, Math.floor(Math.min(canvas.width / cells[0], canvas.height / cells[1])))); set(gl, u, f); gl.drawArrays(gl.POINTS, 0, n);
  });
}

export async function growth(canvas) {
  const { w, h, d } = await load('/data/growth.png'), H = h / 2, S = STEP, out = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let y = S; y < H - S; y += S) for (let x = S; x < w - S; x += S) {
    const at = (X, Y, c) => d[((Y * w) + X) * 4 + c] / 255, av = (Y0, c) => { let v = 0; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) v += at(x + i, y + j + Y0, c); return v / S / S; };
    if (at(x, y + H, 1) < 0.5) continue;
    let edge = false; for (const [a, b] of [[-5, 0], [5, 0], [0, -5], [0, 5]]) { const X = x + a, Y = y + b; if (X < 0 || X >= w || Y < 0 || Y >= H || at(X, Y + H, 1) < 0.5) edge = true; }
    const r = rnd(), q = edge ? 0.25 : 1; out.push(x / S, y / S, r, Math.hypot((x / w - 0.1) * w / H, y / H - 0.42) / 0.62 + (rnd() - 0.5) * 0.1, av(0, 0), av(0, 1) * 1.35, av(0, 2) * 1.35, av(H, 0) * 1.25 * q);
  }
  const st = { grow: 0, sim: 0 };
  dots(canvas, new Float32Array(out), out.length / 8, [w / S, H / S], `
  in vec4 aP,aQ; uniform float uG,uS; out vec4 vC;
  void main(){
    float r=aP.z, P=uGrid.z;
    float b=step(r,aQ.x*1.1), ob=step(r,aQ.x+aQ.y+aQ.w), si=step(r,aQ.x+aQ.y+aQ.z);
    float g=smoothstep(aP.w-.02,aP.w+.1,uG*1.3), k=smoothstep(aP.w-.02,aP.w+.16,uS*1.35);
    float n=mix(ob,si,k)*g, on=max(b,n);
    vC=mix(vec4(.1,.14,.11,.16),mix(vec4(.784,.314,.169,1.),vec4(.08,.1,.08,1.),b),on);
    place(aP.xy,mix(P*.34,P<5.?P:P-1.,on)*(1.+.8*g*(1.-g)*4.*n));
  }`, (gl, u) => { gl.uniform1f(u('uG'), st.grow); gl.uniform1f(u('uS'), st.sim); }, () => st.grow.toFixed(4) + st.sim.toFixed(4));
  return st;
}

export async function forest(canvas) {
  const { w, h, d } = await load('/data/forest.png'), S = STEP, out = [];
  for (let y = 0; y < h; y += S) for (let x = 0; x < w; x += S) {
    const i = (y * w + x) * 4; if (d[i + 2] < 128) continue;
    out.push(x / S, y / S, d[i] + (Math.round(d[i + 1] / 40) << 8), Math.random(), 0, 0, 0, 0);
  }
  const st = { year: 0 };
  dots(canvas, new Float32Array(out), out.length / 8, [w / S, h / S], `
  in vec4 aP; uniform float uY; out vec4 vC;
  float bit(int b,int i){return i<0?0.:float((b>>i)&1);}
  void main(){
    int b=int(aP.z+.5), i=int(floor(uY)); float f=smoothstep(aP.w*.7,aP.w*.7+.3,fract(uY)); int j=min(i+1,9);
    float a0=bit(b,i),a1=bit(b,j),v=mix(a0,a1,f);
    float lost=mix(max(bit(b,0),bit(b,1)),0.,v), fresh=a0*(1.-a1)*f+(i>0?bit(b,i-1)*(1.-a0)*(1.-f):0.);
    vec3 col=mix(vec3(.12,.155,.15),vec3(.36,.2,.15),lost*.75); col=mix(col,vec3(.9,.4,.22),fresh); col=mix(col,vec3(.54,.74,.57),v);
    vC=vec4(col,1.); float P=uGrid.z; place(aP.xy,mix(P*.5,P<5.?P:P-1.,max(v,fresh)));
  }`, (gl, u) => { gl.uniform1f(u('uY'), Math.min(8.999, st.year)); }, () => st.year.toFixed(4));
  return st;
}
