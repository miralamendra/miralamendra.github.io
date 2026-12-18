/* Two films played by the scroll bar: the herd crossing at first light, then the paddy from sunset to
   night. Frames are small WebP files (the herd frames carry a half-size cut-out of the elephants below
   the picture, so the title can stand behind them); only a few are kept decoded around the current one. */
import { context, program, QUAD, texture, fit, near, whileVisible, drawType, typeWidth } from './gl.js';

const FS = `
uniform vec2 uRes; uniform vec2 uFx; uniform float uD,uMix,uA,uFade,uTextX; uniform sampler2D uF,uG,uText; out vec4 o;
float lu(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y*uD-gl_FragCoord.y)/uD, r=p/uRes; float A=uRes.x/uRes.y, k=A/uA;
  vec2 s=k<1.?vec2(k,1.):vec2(1.,1./k);
  vec2 a=vec2((1.-s.x)*uFx.x+r.x*s.x,(1.-s.y)*.7+r.y*s.y), b=vec2((1.-s.x)*uFx.y+r.x*s.x,(1.-s.y)*.6+r.y*s.y);
  vec3 f=texture(uF,vec2(a.x,min(a.y,.998)*2./3.)).rgb, g=texture(uG,b).rgb;
  float t=texture(uText,(p-vec2(uTextX,0.))/uRes).a;
  float L=lu(f), key=1.-smoothstep(.3,.7,texture(uF,vec2(a.x*.4985,(2.+clamp(a.y,.004,.996))/3.)).r);
  f=mix(f,vec3(1.,.985,.95),t*key);
  float m=smoothstep(0.,1.,uMix*1.5-(1.-L)*.5);
  vec3 c=mix(f,g,m);
  float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  o=vec4(mix(c,vec3(.043,.063,.075),uFade)+(n-.5)/255.*1.5,1.);
}`;

function reel(dir, count) {
  const blobs = [], maps = new Map(), wait = new Set(); let want = 0;
  const pad = (i) => String(i).padStart(2, '0');
  const decode = (i) => { if (!blobs[i] || maps.has(i) || wait.has(i)) return; wait.add(i); createImageBitmap(blobs[i]).then((b) => { wait.delete(i); if (Math.abs(i - want) > 9) b.close(); else maps.set(i, b); }); };
  const load = async () => {
    const order = [...Array(count).keys()].sort((a, b) => (a % 8 ? 1 : 0) - (b % 8 ? 1 : 0) || a - b); let k = 0;
    await Promise.all(Array.from({ length: 6 }, async () => { while (k < count) { const i = order[k++]; try { blobs[i] = await (await fetch(`/film/${dir}/${pad(i)}.webp`, { priority: 'low' })).blob(); if (Math.abs(i - want) < 7) decode(i); } catch {} } }));
  };
  return { load, at(x) {
    want = Math.round(Math.min(1, Math.max(0, x)) * (count - 1));
    for (let j = 0; j < 7; j++) { decode(want + j); decode(want - j); }
    for (const [i, b] of maps) if (Math.abs(i - want) > 9) { b.close(); maps.delete(i); }
    let best = -1; for (const i of maps.keys()) if (best < 0 || Math.abs(i - want) < Math.abs(best - want)) best = i;
    if (best < 0) { let n = -1; blobs.forEach((_, i) => { if (n < 0 || Math.abs(i - want) < Math.abs(n - want)) n = i; }); if (n >= 0) decodeFar(n); }
    return best < 0 ? null : [best, maps.get(best)];
  } };
  function decodeFar(i) { if (!wait.has(i)) { wait.add(i); createImageBitmap(blobs[i]).then((b) => { wait.delete(i); maps.set(i, b); }); } }
}

export function crossing(canvas, title) {
  const gl = context(canvas, { alpha: false }); if (!gl) return null;
  const pr = program(gl, QUAD, FS), u = pr.u, tall = innerWidth / innerHeight < 0.9, sfx = tall ? '-s' : '';
  const A = texture(gl, 0), B = texture(gl, 1), T = texture(gl, 2), cv = document.createElement('canvas');
  const herd = reel('herd' + sfx, tall ? 34 : 68), dusk = reel('dusk' + sfx, tall ? 33 : 65), st = { herd: 0, dusk: 0, mix: 0, fade: 0, text: 0 };
  let ia = -1, ib = -1, dirty = true, key = '';
  near(canvas, () => herd.load().then(dusk.load), '200%');
  const type = (w, h, d) => {
    const mg = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--mx-px')) || w * 0.04;
    const lines = tall ? title.split(' ') : [title], m = lines.map((l) => typeWidth(l)), size = Math.min((w - mg * 2) / Math.max(...m.map((x) => x.w - x.left * 2)), h * 0.5);
    drawType(cv, w, h, d, lines, { size, baseline: tall ? h * 0.42 : Math.min(h * 0.16 + size * 0.73, h * 0.5), x: mg - m[0].left * size }); T.set(cv);
  };
  document.fonts.load('500 100px "Inter Variable"').then(() => { key = ''; });
  whileVisible(canvas, () => {
    const f = fit(canvas, 1.5);
    if (f.changed || key !== f.w + 'x' + f.h) { key = f.w + 'x' + f.h; gl.viewport(0, 0, canvas.width, canvas.height); type(f.w, f.h, f.d); dirty = true; }
    if (st.mix < 1) { const a = herd.at(st.herd); if (a && a[0] !== ia) { ia = a[0]; A.set(a[1]); dirty = true; } }
    if (st.mix > 0 || st.herd > 0.5) { const b = dusk.at(st.dusk); if (b && b[0] !== ib) { ib = b[0]; B.set(b[1]); dirty = true; } }
    const sig = [st.mix, st.fade, st.text].join(); if (sig !== st.sig) { st.sig = sig; dirty = true; }
    if (!dirty) return; dirty = false;
    if (st.mix < 1 ? ia >= 0 : ib >= 0) canvas.classList.add('on'); // the still shows until there is a frame to draw
    gl.useProgram(pr.p); gl.uniform1i(u('uF'), 0); gl.uniform1i(u('uG'), 1); gl.uniform1i(u('uText'), 2);
    gl.uniform2f(u('uRes'), f.w, f.h); gl.uniform1f(u('uD'), f.d); gl.uniform1f(u('uA'), tall ? 674 / 700 : 2.4); gl.uniform2f(u('uFx'), 0.46, tall ? 0.4 : 0.12);
    gl.uniform1f(u('uMix'), st.mix); gl.uniform1f(u('uFade'), st.fade); gl.uniform1f(u('uTextX'), st.text * f.w);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }, '20%');
  return st;
}
