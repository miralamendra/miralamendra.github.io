/* Sri Lanka's forest, drawn cell by cell from the study raster. Ten decades, packed as bits. */
import { context, program, fit, whileVisible } from './gl.js';

async function raster(src) {
  const i = await createImageBitmap(await (await fetch(src)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const c = document.createElement('canvas'); c.width = i.width; c.height = i.height;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0);
  return { w: i.width, h: i.height, d: x.getImageData(0, 0, i.width, i.height).data };
}

export async function forest(canvas) {
  const { w, h, d } = await raster('/data/forest.png'), S = innerWidth < 900 ? 3 : 2, out = [];
  for (let y = 0; y < h; y += S) for (let x = 0; x < w; x += S) {
    const i = (y * w + x) * 4; if (d[i + 2] < 128) continue;
    out.push(x / S, y / S, d[i] + (Math.round(d[i + 1] / 40) << 8), Math.random());
  }
  const gl = context(canvas, { premultipliedAlpha: true }); if (!gl) return null;
  const { p, u } = program(gl, `in vec4 aP; uniform vec2 uRes; uniform vec3 uGrid; uniform float uY; out vec3 vC;
  float bit(int b,int i){return float((b>>i)&1);}
  void main(){
    int b=int(aP.z+.5), i=int(floor(uY)), j=min(i+1,9); float f=smoothstep(aP.w*.6,aP.w*.6+.4,fract(uY));
    float was=bit(b,0), now=mix(bit(b,i),bit(b,j),f);
    vC=mix(mix(vec3(.984,.851,.776),vec3(1.,.71,.18),was),vec3(.878,.129,.541),now);
    float P=uGrid.z; vec2 o=(uRes-uGrid.xy*P)*.5, c=o+(aP.xy+.5)*P; gl_PointSize=ceil(P)+.5; gl_Position=vec4(c.x/uRes.x*2.-1.,1.-c.y/uRes.y*2.,0.,1.);
  }`, `in vec3 vC; out vec4 o; void main(){o=vec4(vC,1.);}`);
  gl.bindVertexArray(gl.createVertexArray()); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(p, 'aP'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 0, 0);
  const st = { year: 0 }, W = w / S, H = h / S; let key = '';
  whileVisible(canvas, () => {
    const f = fit(canvas, 2), k = [f.w, f.h, f.d, st.year].join(); if (k === key) return; key = k;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(p);
    gl.uniform2f(u('uRes'), canvas.width, canvas.height); gl.uniform3f(u('uGrid'), W, H, Math.min(canvas.width / W, canvas.height / H)); gl.uniform1f(u('uY'), Math.min(8.999, st.year));
    gl.drawArrays(gl.POINTS, 0, out.length / 4);
  });
  return st;
}
