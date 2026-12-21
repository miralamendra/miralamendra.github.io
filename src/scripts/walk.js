/* The opening. Dots leave the middle of Colombo and walk its real streets outward until the city fills the window, then drift together into the nine pictures.
   Only the dots are drawn here. The pictures under them are the page's own, so nothing is loaded twice and nothing jumps at the end. */
import Plan from './walk.worker.js?worker&inline';
import { still } from './type.js';
const VS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;
layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=2) in vec4 c;layout(location=3) in vec4 e;
uniform sampler2DArray pics;uniform vec4 box[9];uniform vec2 S;uniform vec3 turn;uniform float t,go,px,sz,fade,D,big;out vec4 col;out float R,glow,soft;
float ease(float x){x=clamp(x,0.,1.);return x*x*x*(x*(6.*x-15.)+10.);}
vec3 pal(float x){x=clamp(x,0.,1.)*5.;vec3 c=mix(vec3(.10,.24,.74),vec3(.13,.56,.55),smoothstep(0.,1.,x));c=mix(c,vec3(.93,.80,.58),smoothstep(1.,2.,x));c=mix(c,vec3(.98,.60,.28),smoothstep(2.,3.,x));c=mix(c,vec3(.94,.33,.30),smoothstep(3.,4.,x));return mix(c,vec3(.78,.13,.45),smoothstep(4.,5.,x));}
void main(){
  /* One ground, one camera. A turning disc of fine lanes lies where the city will be, and every dot settles onto a street close to it. */
  float L=length(S),r1=fract(c.w*61.7+e.w*13.1),r2=fract(c.w*17.3+e.w*91.7),r3=fract(c.w*131.9+e.w*7.7),R0=length(a.xy)/L,at=.7+min(R0,.62)*1.75+r1*.10,g=ease((t-at-.05)/.92),k=min(3.,max(t-.5,0.)*.5);
  vec2 h=k<1.?mix(a.xy,a.zw,k):k<2.?mix(a.zw,b.xy,k-1.):mix(b.xy,b.zw,k-2.);
  float rr=abs(R0+(r1-.5)*.12)+.012*r2,lane=floor(rr*96.),lh=fract(sin(lane*12.9898)*43758.5453);rr=mix(rr,(lane+.5)/96.,.9*smoothstep(.03,.16,rr));
  float A4=1.570796,tw=9.6*pow(rr,.72),base=atan(a.y,a.x)-tw,arm=floor(base/A4+.5),off=(r3-.5)*2.,res=(base-arm*A4)*mix(1.,.26,smoothstep(.0,.10,rr))+off*abs(off)*.34,an=arm*A4+res+tw+(1.55-1.7*min(rr,.7))*(t-at-.75);
  vec3 cloud=vec3(vec2(cos(an),sin(an))*rr*L,(r2-.5)*S.y*(.006+.05*exp(-rr*rr*420.)));
  /* the busiest streets rise as thin curtains of light, one wave from the middle outward */
  float up=smoothstep(1.3,2.0,t-c.z*.6)*(1.-smoothstep(2.6,3.3,t)),run=c.z*4.-t*1.9+c.y*.35,pulse=pow(.5+.5*cos(run*6.28318),22.),hi=r2*r2*step(.72,r3);
  float fall=sin(g*3.14159);vec3 p=mix(cloud,vec3(h,hi*c.x*c.x*S.y*.13*up),g);p.z+=fall*S.y*(.03+.10*r2*r2);p*=turn.z;
  float cy=cos(turn.y),sy=sin(turn.y),ct=cos(turn.x),st=sin(turn.x);p.xy=mat2(cy,sy,-sy,cy)*p.xy;p=vec3(p.x,p.y*ct-p.z*st,p.y*st+p.z*ct)+vec3(S*.5,0.);
  vec4 x=box[int(e.z)];vec2 q=e.xy,u=q;float A=x.z/x.w;if(A<1.)u.x=.5+(u.x-.5)*A;else{float y=int(e.z)==4?.12:.5;u.y=(1.-1./A)*y+u.y/A;}
  vec3 to=vec3(x.xy+(q-.5)*x.zw,0.),kc=texture(pics,vec3(u,e.z)).rgb;
  float late=clamp(to.x/S.x*.45+to.y/S.y*.25+.12*sin(to.y*.006+to.x*.004),0.,1.)*.42+e.w*.05,w=ease((go-late)/.53),mid=sin(w*3.14159);
  vec2 n=vec2(sin(p.y*.0042+t*.6)+.6*sin(p.x*.007),cos(p.x*.0036-t*.5)+.6*sin(p.y*.006)),away=p.xy-S*vec2(.5,.5);vec3 P=mix(p,to,w);P.xy+=(n*.085+vec2(-away.y,away.x)/S.y*.34)*mid*S.y*(.88+.24*e.w);P.z+=mid*S.y*(.17+.12*e.w)*(.6+.4*sin(p.x*.005+p.y*.004));
  float W=max(D-P.z,1.),rel=(W-D)/D,still=smoothstep(.1,.9,w),core=exp(-rr*rr*70.);
  /* colour: rose in the middle, through gold, to blue far out. Main streets lead, small ones stay quiet. */
  vec3 disc=pal(1.04-rr*2.15+.16*(lh-.5))*(.30+1.15*lh*lh+.35*r3)*(1.+.9*core),road=pal(1.-c.z*.98)*(.46+.66*c.x+.6*c.w*c.w);road+=(road*1.1+vec3(.55,.44,.32)*c.x)*pulse*(.2+1.1*c.x)*(1.-hi*.6);road*=1.-.55*hi*up;
  vec3 tone=mix(disc,road,smoothstep(.15,.95,g));vec2 v=(P.xy-S*.5)/S;tone*=1.-.55*smoothstep(.32,.68,length(v*vec2(.9,1.)));tone*=mix(1.,.30,smoothstep(.05,.95,rel));tone*=1.+.35*mid;
  float in0=smoothstep(0.,.9,t-r3*.3-rr*.5),dot=mix(1.05+1.5*r3*r3*r3,.86+.5*c.w,g)*(.8+.4*c.w)*S.y/900.*big,size=mix(dot,sz,smoothstep(.1,.95,w))*min(D/W,1.9),blur=min(abs(rel)*S.y*.0085,S.y*.012)*(1.-still);
  float d=(size+blur)*px,thin=size/(size+blur);col=vec4(mix(tone,kc,smoothstep(.42,.96,w)),mix(in0*.94,1.,smoothstep(.12,.8,w))*fade*pow(thin,1.45));glow=mix(.5,1.,smoothstep(.2,.8,w));soft=(1.-thin)*.8;
  col.a*=min(1.,d*d/2.2)*smoothstep(D*.12,D*.34,W);R=max(d,1.5);gl_PointSize=R+1.;
  gl_Position=vec4((P.x-S.x*.5)*2./S.x*D,(S.y*.5-P.y)*2./S.y*D,0.,W);if(col.a<.004||D-P.z<1.)gl_Position=vec4(9.,9.,9.,1.);
}`, FS = `#version 300 es
precision highp float;in vec4 col;in float R,glow,soft;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*(R+1.),k=smoothstep(R*.5+.5,R*.5-.6-soft*R*.5,d)*col.a;o=vec4(col.rgb*k,k*glow);}`,
/* The glow: the dots, small and blurred, laid over themselves */
/* The streets: solid, round at every joint, lit along the middle, with light running outward */
RV = `#version 300 es
precision highp float;layout(location=4) in vec4 s;layout(location=5) in vec4 i;uniform vec2 S;uniform vec3 turn;uniform float D;out vec2 m,b,w;out float h,z;flat out float n,k,d0,d1;
void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.,d=s.zw-s.xy;n=max(length(d),.001);d/=n;h=i.w;float e=h+3.;float x=c.x<0.?-e:n+e,y=c.y*e;m=vec2(x,y);w=s.xy+d*x+vec2(-d.y,d.x)*y;k=i.z;d0=i.x;d1=i.y;
  vec3 p=vec3(w,0.)*turn.z;float cy=cos(turn.y),sy=sin(turn.y),ct=cos(turn.x),st=sin(turn.x);p.xy=mat2(cy,sy,-sy,cy)*p.xy;p=vec3(p.x,p.y*ct,p.y*st);float W=max(D-p.z,1.);z=(W-D)/D;b=p.xy/S;gl_Position=vec4(p.x*2./S.x*D,-p.y*2./S.y*D,0.,W);if(D-p.z<1.)gl_Position=vec4(9.,9.,9.,1.);}`, RF = `#version 300 es
precision highp float;in vec2 m,b,w;in float h,z;flat in float n,k,d0,d1;uniform vec2 S;uniform float t,go,fade;out vec4 o;
vec3 pal(float x){x=clamp(x,0.,1.)*5.;vec3 c=mix(vec3(.10,.24,.74),vec3(.13,.56,.55),smoothstep(0.,1.,x));c=mix(c,vec3(.93,.80,.58),smoothstep(1.,2.,x));c=mix(c,vec3(.98,.60,.28),smoothstep(2.,3.,x));c=mix(c,vec3(.94,.33,.30),smoothstep(3.,4.,x));return mix(c,vec3(.78,.13,.45),smoothstep(4.,5.,x));}
void main(){float x=clamp(m.x,0.,n),q=length(vec2(m.x-x,m.y)),a=max(fwidth(q),.0001),in1=1.-smoothstep(h-a*.6,h+a*.6,q),d=mix(d0,d1,x/n);
  /* drawn outward just as the dots come down, let go again just as they leave */
  float at=.7+min(length(w)/length(S),.62)*1.75,on=smoothstep(.6,1.25,t-at),lx=.415+.585*(w.x/S.x+.5),ly=w.y/S.y+.5,off=1.-smoothstep(.10,.30,go-(lx*.45+ly*.25)*.42);
  float e=q/h,run=d*4.-t*1.9,pulse=pow(.5+.5*cos(run*6.28318),22.);vec3 c=pal(1.-d*.98);c*=(.38+.50*k)*(1.05-.35*e*e);c+=(c*.9+vec3(.42,.34,.25)*(.25+.75*k))*pulse*(1.-.6*e*e);
  c*=mix(1.,.30,smoothstep(.05,.95,z))*(1.-.5*smoothstep(.34,.7,length(b*vec2(.9,1.))));float A=in1*on*off*fade*.2; /* only a faint bed: the dots are the street */ o=vec4(c*A,A);if(A<.003)discard;}`,
QV = `#version 300 es
out vec2 u;void main(){u=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(u*2.-1.,0.,1.);}`, BF = `#version 300 es
precision highp float;in vec2 u;uniform sampler2D s;uniform vec2 d;out vec4 o;void main(){vec4 c=texture(s,u)*.1964;for(int i=1;i<5;i++){float w=i==1?.1748:i==2?.1210:i==3?.0702:.0358;c+=(texture(s,u+d*float(i))+texture(s,u-d*float(i)))*w;}o=c;}`, MF = `#version 300 es
precision highp float;in vec2 u;uniform sampler2D s,n,m;uniform float k;out vec4 o;void main(){vec3 g=texture(n,u).rgb*.42+texture(m,u).rgb*1.05;o=texture(s,u)+vec4(g*k,0.);}`;
const cl = (x) => Math.min(1, Math.max(0, x)), sm = (x) => (x = cl(x), x * x * x * (x * (6 * x - 15) + 10)), ease2 = (x) => (x = cl(x), x * x * (3 - 2 * x)), mix = (a, b, t) => a + (b - a) * t;
const HOLD = 3.35, MOVE = 2.3;

/* Gets everything ready and says whether it can run. `streets` is a promise of the file's text, `list` the nine cells. */
export async function prepare(streets, list) {
  const W = innerWidth, H = innerHeight, canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return null;
  const make = (v, f) => { const p = gl.createProgram(); for (const [t, c] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, c); gl.compileShader(o); gl.attachShader(p, o); } gl.linkProgram(p); return p; }, p = make(VS, FS), blurs = make(QV, BF), mixes = make(QV, MF), road = make(RV, RF);
  const text = await streets; if (!text) return null;
  let count = 0;
  let dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(6e6 / (W * H)));
  const places = () => list.map((c) => { const b = c.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width, h: b.height }; }), cells = places(), area = cells.reduce((s, c) => s + c.w * c.h, 0), N = Math.round(Math.min((navigator.deviceMemory || 8) < 3 ? 70000 : (navigator.hardwareConcurrency || 4) > 4 ? 260000 : 130000, Math.max(120000, area / 2.9)));
  const plan = new Plan(), data = await new Promise((r) => { plan.onmessage = (e) => r(e.data); plan.onerror = () => r(null); plan.postMessage({ text, W, H, N, cells }); }); plan.terminate(); if (!data) return null; const [dots, lines] = data, pieces = lines.length / 8;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); canvas.className = 'walk'; canvas.style.width = `${W}px`; canvas.style.height = `${H}px`; canvas.setAttribute('aria-hidden', 'true');
  if ([p, blurs, mixes, road].some((x) => !gl.getProgramParameter(x, gl.LINK_STATUS))) return null; gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, dots, gl.STATIC_DRAW); for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, i * 16); }
  const own = gl.createVertexArray(); gl.bindVertexArray(own); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, lines, gl.STATIC_DRAW); for (const i of [4, 5]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 4) * 16); gl.vertexAttribDivisor(i, 1); } gl.bindVertexArray(null);
  /* The small copy inside the page gives the dots their colour at once, the real picture as soon as it is in */
  const Z = 256; gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture()); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, Z, Z, 9); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, gl.CLAMP_TO_EDGE);
  const flat = new Uint8Array(Z * Z * 4); list.forEach((c, i) => { const v = getComputedStyle(c).backgroundColor.match(/\d+/g).map(Number); for (let k = 0; k < flat.length; k += 4) { flat[k] = v[0]; flat[k + 1] = v[1]; flat[k + 2] = v[2]; flat[k + 3] = 255; } gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, Z, Z, 1, gl.RGBA, gl.UNSIGNED_BYTE, flat); });
  let live = true, ready = 0; const queue = []; let turn = Promise.resolve(); /* one at a time */
  await Promise.all(list.map(async (c, i) => { try { const m = getComputedStyle(c).backgroundImage.match(/url\("?([^")]+)/); if (!m) return; const s = new Image(); s.src = m[1]; await s.decode(); const b = await createImageBitmap(s, { resizeWidth: Z, resizeHeight: Z, resizeQuality: 'high' }); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, Z, Z, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); b.close(); } catch {} }));
  list.forEach((c, i) => { const im = c.querySelector('img'); im.decode().then(() => (turn = turn.then(async () => { if (!live) return; queue.push([i, await createImageBitmap(im, { resizeWidth: Z, resizeHeight: Z, resizeQuality: 'medium' })]); await new Promise((r) => setTimeout(r, 40)); }))).catch(() => { ready++; }); });
  const u = (n) => gl.getUniformLocation(p, n), L = Object.fromEntries(['t', 'go', 'fade', 'turn', 'sz', 'big'].map((n) => [n, u(n)])); const box = u('box'), land = (l) => gl.uniform4fv(box, l.flatMap((c) => [c.x, c.y, c.w, c.h])); land(cells); gl.uniform2f(u('S'), W, H); gl.uniform1f(u('px'), dpr); gl.uniform1f(u('D'), H / 2 / Math.tan(.35)); const share = (n) => { count = n; gl.uniform1f(L.sz, Math.sqrt(area / n) * 1.62); gl.uniform1f(L.big, Math.min(1.5, Math.sqrt(N / n))); }; share(N);
  gl.viewport(0, 0, canvas.width, canvas.height); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  /* Three pictures to work in: the dots, a quarter-size copy for the near glow, a sixteenth-size one for the wide glow */
  const M = Object.fromEntries(['t', 'go', 'fade', 'turn', 'S', 'D'].map((n) => [n, gl.getUniformLocation(road, n)])); gl.useProgram(road); gl.uniform2f(M.S, W, H); gl.uniform1f(M.D, H / 2 / Math.tan(.35)); gl.useProgram(p);
  let shine = true; const layer = (w, h) => { const x = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); return { x, f, w, h }; };
  gl.activeTexture(gl.TEXTURE1); const cw = canvas.width, ch = canvas.height, all = layer(cw, ch), [n1, n2] = [0, 0].map(() => layer(cw >> 2, ch >> 2)), [w1, w2] = [0, 0].map(() => layer(cw >> 4, ch >> 4)); gl.activeTexture(gl.TEXTURE0);
  const ud = gl.getUniformLocation(blurs, 'd'), uk = gl.getUniformLocation(mixes, 'k'); gl.useProgram(blurs); gl.uniform1i(gl.getUniformLocation(blurs, 's'), 1); gl.useProgram(mixes); ['s', 'n', 'm'].forEach((n, i) => gl.uniform1i(gl.getUniformLocation(mixes, n), i + 1)); gl.useProgram(p);
  const pass = (from, to, x, y) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.w, to.h); gl.bindTexture(gl.TEXTURE_2D, from.x); gl.uniform2f(ud, x, y); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const light = (k) => {
    gl.disable(gl.BLEND); gl.useProgram(blurs); gl.activeTexture(gl.TEXTURE1); pass(all, n1, 1 / n1.w, 0); pass(n1, n2, 0, 1 / n1.h); pass(n2, w1, 1 / w1.w, 0); pass(w1, w2, 0, 1 / w1.h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cw, ch); gl.useProgram(mixes); gl.uniform1f(uk, k); [all, n2, w2].forEach((l, i) => { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, l.x); }); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0); gl.enable(gl.BLEND); gl.useProgram(p);
  };
  const scale = (d) => { dpr = d; canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform1f(u('px'), d); };
  const draw = (t, go, fade) => { const k = shine ? 1 - sm((go - .2) / .55) : 0; gl.bindFramebuffer(gl.FRAMEBUFFER, k > 0 ? all.f : null); if (queue.length) { const [i, b] = queue.shift(); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, Z, Z, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); b.close(); ready++; } const look = [mix(.9, 0, ease2((t - 1) / 3)), mix(-.85, 0, ease2((t + .5) / 4.4)), mix(1.62, 1, ease2((t - .5) / 3.4))]; gl.clear(gl.COLOR_BUFFER_BIT);
    const tell = (l) => { gl.uniform1f(l.t, t); gl.uniform1f(l.go, go); gl.uniform1f(l.fade, fade); gl.uniform3f(l.turn, ...look); };
    if (t > 1 && go < .75) { gl.useProgram(road); tell(M); gl.bindVertexArray(own); gl.blendEquation(gl.MAX); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, pieces); gl.blendEquation(gl.FUNC_ADD); gl.bindVertexArray(null); gl.useProgram(p); }
    tell(L); gl.drawArrays(gl.POINTS, 0, count); if (k > 0) light(k * fade); };
  draw(0, 0, 0); document.body.append(canvas);
  /* on.pictures: the page's own pictures may show. on.words: the rest of the page may come in. */
  return (on) => new Promise((done) => {
    let t = 0, m = 0, last = 0, f = 1, slow = 0, stuck = 0, sum = 0, n = 0, quit = false, a = 0, b = 0; const from = performance.now();
    /* Only a click, a tap or Enter, Space or Escape leaves early, and not in the first moment, when it is mostly by accident */
    const events = ['pointerdown', 'keydown', 'resize'], stop = (e) => {
      if (e.type === 'resize') { if (innerWidth > W * 1.12 || innerHeight > H * 1.3 || innerWidth < W * .7) quit = true; else land(places()); /* a bar came or went: land where the pictures are now */ }
      else if (performance.now() - from > 900 && (e.type === 'pointerdown' || ['Enter', ' ', 'Escape'].includes(e.key))) quit = true;
    }; events.forEach((e) => addEventListener(e, stop, { passive: true }));
    const tick = (now) => {
      const real = last ? now - last : 0, dt = Math.min(real / 1000, n > 60 && slow > 2 ? .12 : .034); last = now; t += dt; if (n++ > 30 && real > 45 && !document.hidden) { slow++; if (real > 260 && ++stuck > 8) quit = true; }
      /* A weaker computer gets less glow, then fewer and larger dots, then a smaller picture, settled while they are still faint */
      if (n > 3 && n < 60 && !document.hidden) { sum += real; if (n % 7 === 3) { if (sum / 7 > 22) { if (shine) shine = false; else if (count > 65000) share(Math.max(65000, count >> 1)); else if (dpr > 1) scale(1); else if (count > 32000) share(32000); else if (sum / 7 > 40 && dpr > .6) scale(.6); } sum = 0; } }
      if (still) return calm(real / 1000);
      /* The pictures get a little longer to arrive, but never hold the page up */
      if (m || (t > HOLD && (ready >= 9 || t > HOLD + 2.6))) m += dt; const go = m / MOVE;
      if (!a && (m > MOVE - .5 || quit)) { a = 1; on.pictures(quit); } if (!b && (m > MOVE - .15 || quit)) { b = 1; on.words(); }
      if (quit) f -= dt / .45; else if (m > MOVE + .1) f -= dt / .6;
      const end = () => { if (!a) on.pictures(true); if (!b) on.words(); live = false; events.forEach((e) => removeEventListener(e, stop)); canvas.style.visibility = 'hidden'; setTimeout(() => canvas.remove(), 4000); done(); };
      if (f <= 0 || gl.isContextLost()) return end();
      try { draw(t, Math.min(1, go), f * f * (3 - 2 * f)); } catch { return end(); } requestAnimationFrame(tick);
    };
    /* With motion turned off: the finished city fades in, stays a moment and gives way to the page. Nothing flies or turns. */
    let c = 0; const calm = (d) => {
      c += Math.min(d, .1); if (quit && c < 2.6) c = 2.6; const out = cl((c - 2.6) / .7), k = cl(c / .9) * (1 - out);
      if (!a && out > .8) { a = b = 1; on.pictures(); on.words(); }
      if (out >= 1 || gl.isContextLost()) { if (!a) on.words(); live = false; events.forEach((e) => removeEventListener(e, stop)); canvas.remove(); return done(); }
      try { draw(4.6, 0, k * k * (3 - 2 * k)); } catch { on.words(); canvas.remove(); return done(); } requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
