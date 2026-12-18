/* The lake. Two films of the same water, by moonlight and at dawn. The name stands on the waterline
   behind the elephants and is mirrored below. The night film carries its own cut-out: the top 800 rows are
   picture, the last 200 are a matte of the elephants for rows 330 to 530.
   Below that the water is drawn out to the foot of the screen. */
import { context, program, QUAD, texture, fit, whileVisible, drawType, typeWidth, motionOK } from './gl.js';

const FS = `
uniform vec2 uRes,uFilm,uFx; uniform float uD,uT,uDawn,uRise,uBase,uCap,uLine,uTop,uFoot,uName;
uniform vec3 uGround; uniform vec4 uRip[6]; uniform sampler2D uNight,uDay,uText; out vec4 o;
float lu(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 night(vec2 uv){return texture(uNight,vec2(uv.x,min(uv.y,.998)*.8)).rgb;}
vec2 film(vec2 p){return vec2((p.x-uFx.x)/uFilm.x,p.y/uFilm.y);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y*uD-gl_FragCoord.y)/uD;
  float w=p.y-uBase, dep=clamp(w/(uRes.y-uBase),0.,1.);
  vec2 off=vec2(0.);
  if(w>0.){
    float k=mix(.34,.055,sqrt(dep));
    off.x=(sin(p.y*k+uT*1.1)+.6*sin(p.y*k*1.7-uT*.8+p.x*.004))*mix(.3,4.2,dep);
    off.y=sin(p.y*k*.8+uT*.9+p.x*.006)*mix(.2,2.2,dep);
    for(int i=0;i<6;i++){
      vec4 r=uRip[i]; if(r.w<=.001)continue;
      vec2 d=(p-r.xy)*vec2(1.,mix(5.5,2.4,dep)); float L=length(d)+.001,f=L-r.z*95.;
      off+=d/L*sin(f*.11)*exp(-f*f*.0007)*r.w*mix(2.,9.,dep);
    }
  }
  vec2 q=p+off*.7;
  if(q.y>uBase&&uRes.y>uFilm.y){ /* the film ends above the foot of the screen: draw its water out, gently at first */
    float F=uFilm.y-uBase,H=uRes.y-uBase,k=H/F,t=clamp((q.y-uBase)/H,0.,1.); q.y=uBase+F*(1.-pow(1.-.75*t,k))/(1.-pow(.25,k));
  }
  vec2 uv=clamp(film(q),vec2(.001),vec2(.999));
  vec3 n=night(uv), d=texture(uDay,uv).rgb;
  n*=mix(vec3(1.),vec3(.26,.38,.55),smoothstep(.72,.95,p.y/uRes.y)); /* keeps the line of text readable over the moonlight */
  vec2 s=film(p)*vec2(uFilm.x/uFilm.y,1.)-vec2(uFx.y*uFilm.x/uFilm.y,.655);
  float sd=length(s), m=smoothstep(0.,1.,uDawn*2.5-sd*.72);
  vec3 c=mix(n,d,m);
  c+=vec3(1.,.74,.46)*exp(-sd*2.4)*sin(3.1416*clamp(uDawn,0.,1.))*.3;
  if(uName>0.){
    float a;
    if(w<0.){
      a=texture(uText,vec2(p.x,p.y-(1.-uRise)*uCap*1.12)/uRes).a;
      a*=mix(1.,.36,smoothstep(uBase-uLine*1.02,uBase-uLine*.3,p.y));
      vec2 f=film(p); float my=(f.y*800.-330.)/200.; if(my>.005&&my<.995)a*=1.-smoothstep(.2,.8,texture(uNight,vec2(f.x,.8+my*.2)).r);
    }else{
      vec2 t=vec2(p.x+off.x*1.6,2.*uBase-p.y-off.y*1.5-(1.-uRise)*uCap*1.12);
      a=t.y<uBase?texture(uText,t/uRes).a:0.;
      a*=.42*(1.-smoothstep(0.,uCap*1.5,w))*smoothstep(.1,.24,lu(n));
    }
    c=mix(c,mix(vec3(.925,.955,.985),vec3(1.,.965,.91),m),a*uName*(1.-smoothstep(.3,.9,m)));
  }
  float y=p.y/uRes.y;
  c=mix(c,uGround,smoothstep(.66,1.,y)*uFoot);
  c=mix(c,uGround,(1.-smoothstep(0.,.42,y))*uTop);
  float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  o=vec4(c+(g-.5)/255.*1.5,1.);
}`;

const film = (name) => {
  const v = document.createElement('video');
  Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', src: `/film/${name}.mp4` });
  v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
  return v;
};
const still = (tex, name, then) => { const i = new Image(); i.onload = () => { if (!tex.film) tex.set(i); then && then(); }; i.src = `/film/${name}.webp`; };

export function lake(canvas, { name, ground = [0.925, 0.922, 0.906], night = true, dawn = 0, top = 0, foot = null } = {}) {
  const gl = context(canvas, { alpha: false });
  if (!gl) return null;
  const pr = program(gl, QUAD, FS), u = pr.u, tall = innerWidth / innerHeight < 0.9, sfx = tall ? '-s' : '';
  const N = texture(gl, 0), D = texture(gl, 1), T = texture(gl, 2), cv = document.createElement('canvas');
  const st = { dawn, rise: motionOK && name ? 0 : 1, name: name ? 1 : 0, live: false };
  const vids = { n: night && film('lake-night' + sfx), d: null };
  let L = null, cap = 2, slow = 0, last = 0;
  const ready = new Promise((r) => still(night ? N : D, night ? 'lake-night' + sfx + '-p' : 'lake-dawn' + sfx, r));
  const wantDay = () => { if (vids.d) return; vids.d = film('lake-dawn' + sfx); if (night) still(D, 'lake-dawn' + sfx); if (motionOK) vids.d.play().catch(() => {}); };
  if (night) { if (motionOK) vids.n.play().catch(() => {}); setTimeout(wantDay, 2500); } else wantDay();
  if (document.hidden === false) addEventListener('pointerdown', () => { for (const v of Object.values(vids)) if (v && v.paused && motionOK) v.play().catch(() => {}); }, { once: true });

  const rip = Array.from({ length: 6 }, () => [0, 0, 0, 0]); let ri = 0, lx = 0, ly = 0;
  if (motionOK && matchMedia('(hover:hover)').matches) canvas.parentElement.addEventListener('pointermove', (e) => {
    const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    if (!L || y < L.base + 6 || Math.hypot(x - lx, y - ly) < 70) return;
    rip[ri++ % 6] = [x, y, 0, 1]; lx = x; ly = y;
  }, { passive: true });

  const layout = (w, h, d) => {
    // The film fills about three quarters of the height; water continues below it.
    const A = tall ? 1 : 2.4, fh = Math.max(w / A, h * (tall ? 0.76 : 0.78)), fw = fh * A;
    const focus = tall ? 0.56 : 0.5, fx = Math.min(0, Math.max(w - fw, w / 2 - fw * focus));
    const base = fh * 0.638, mg = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--mx-px')) || w * 0.04;
    L = { fh, fw, fx, base, cap: 0 };
    if (name) {
      const lines = tall ? name.split(' ') : [name], ms = lines.map((l) => typeWidth(l)), W = Math.max(...ms.map((m) => m.w - m.left * 2));
      const size = Math.min((w - mg * 2) / W, h * 0.42);
      drawType(cv, w, h, d, lines, { size, baseline: base - size * (tall ? 0.78 : 0.2), x: mg - ms[0].left * size });
      T.set(cv); L.cap = size * (0.73 + (lines.length - 1) * 0.92); L.line = size * 0.73;
    }
  };
  const draw = (t) => {
    const f = fit(canvas, cap);
    if (f.changed || !L) { gl.viewport(0, 0, canvas.width, canvas.height); layout(f.w, f.h, f.d); }
    const dt = Math.min(0.05, t - last); if (last && t - last > 0.03 && t - last < 0.2) { if (++slow > 40 && cap > 1) { cap = 1; slow = 0; } } else slow = Math.max(0, slow - 1); last = t;
    if (night && vids.n.readyState > 2 && st.dawn < 1) { N.film = true; N.set(vids.n); }
    if (vids.d && vids.d.readyState > 2 && st.dawn > 0) { D.film = true; D.set(vids.d); }
    gl.useProgram(pr.p);
    gl.uniform1i(u('uNight'), 0); gl.uniform1i(u('uDay'), 1); gl.uniform1i(u('uText'), 2);
    gl.uniform2f(u('uRes'), f.w, f.h); gl.uniform1f(u('uD'), f.d); gl.uniform1f(u('uT'), motionOK ? t : 0);
    gl.uniform2f(u('uFilm'), L.fw, L.fh); gl.uniform2f(u('uFx'), L.fx, tall ? 0.7 : 0.875);
    gl.uniform1f(u('uBase'), L.base); gl.uniform1f(u('uCap'), L.cap); gl.uniform1f(u('uLine'), L.line || 1); gl.uniform1f(u('uDawn'), st.dawn); gl.uniform1f(u('uRise'), st.rise);
    gl.uniform1f(u('uName'), st.name); gl.uniform1f(u('uTop'), top); gl.uniform1f(u('uFoot'), foot ?? Math.max(0, st.dawn * 1.6 - 0.6)); gl.uniform3fv(u('uGround'), ground);
    for (const r of rip) { r[2] += dt; r[3] *= Math.exp(-dt * 1.5); }
    gl.uniform4fv(u('uRip'), rip.flat());
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  whileVisible(canvas, draw, '0px');
  document.fonts.load('500 100px "Inter Variable"').then(() => { L = null; });
  ready.then(() => requestAnimationFrame(() => canvas.classList.add('on')));
  return { st, ready: Promise.all([ready, document.fonts.load('500 100px "Inter Variable"')]) };
}
