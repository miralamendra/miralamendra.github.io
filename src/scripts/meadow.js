/* Moonlit meadow: procedural WebGL2 grass field with wind, footstep trail and adaptive quality.
   Ported from sketches/g-meadow.html. */
(() => {
'use strict';
const canvas = document.getElementById('field');
const CTX = {antialias:false, alpha:false, depth:false, stencil:false, powerPreference:'high-performance'};
// failIfMajorPerformanceCaveat refuses a context the browser would emulate on the CPU
let gl = canvas.getContext('webgl2', {...CTX, failIfMajorPerformanceCaveat:true});
let SOFTWARE = false;
if (!gl) { gl = canvas.getContext('webgl2', CTX); SOFTWARE = !!gl; }
if (gl) {
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const name = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
  if (/swiftshader|llvmpipe|softpipe|software|basic render|microsoft basic/i.test(name)) SOFTWARE = true;
}
if (new URLSearchParams(location.search).has('software')) SOFTWARE = true;   // to preview this mode
// still mode: draw the real meadow once (and again after scroll/resize), never animate
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!gl) { document.documentElement.classList.add('no-gl'); return; }
const FLOAT = !!gl.getExtension('EXT_color_buffer_float');

/* ================================================================ shaders */
const NOISE = `
float hash12(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec2 hash22(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.xx+p3.yz)*p3.zy);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash12(i),hash12(i+vec2(1,0)),u.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vnoise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+vec2(1.7,9.2);a*=.5;}return s/.9375;}
`;

/* Shared by everything that stands in the field: placement + wind map lookup + lighting constants */
const FIELD = `
uniform mat4 uVP, uBaseInv;
uniform vec3 uBaseCam, uCam;
uniform float uPx, uTime;
uniform vec2 uNdcLo, uNdcHi;
uniform vec2 uMapMin, uMapSize, uWind, uEnc;
uniform sampler2D uState, uField;
${NOISE}
vec3 groundPoint(vec2 uv){
  vec2 ndc=mix(uNdcLo,uNdcHi,uv);
  vec4 f=uBaseInv*vec4(ndc,1.,1.); f.xyz/=f.w;
  vec3 d=normalize(f.xyz-uBaseCam);
  d.y=min(d.y,-.06);
  vec3 p=uBaseCam+d*(-uBaseCam.y/d.y); p.y=0.; return p;
}
vec2 mapUv(vec2 xz){return (xz-uMapMin)/uMapSize;}
vec2 windAt(vec2 xz){return (textureLod(uState,mapUv(xz),0.).xy-uEnc.y)*uEnc.x;}
vec4 fieldAt(vec2 xz){return textureLod(uField,mapUv(xz),0.);}
`;
const LIGHT = `
uniform highp vec3 uCam;            // shared with the vertex stage: precision must match
uniform vec3 uSun, uSunC, uSky, uFogC, uTrans, uGround, uSheen;
uniform float uFogD;
float fogF(float d){return 1.-exp(-max(d-30.,0.)*uFogD);}
`;

/* ---- wind simulation: each texel is a damped spring driven by gusts, the cursor and click ripples */
const SIM_FS = `#version 300 es
precision highp float;
uniform sampler2D uState;
uniform vec2 uMapMin, uMapSize, uWind, uMouseVel, uEnc;
uniform float uTime, uDt, uWindStr, uDirect;
uniform vec4 uMouse, uRip[4];
in vec2 vUv;
layout(location=0) out vec4 oState;
layout(location=1) out vec4 oField;
${NOISE}
void main(){
  vec2 xz=uMapMin+vUv*uMapSize;
  vec2 wd=uWind, wp=vec2(-wd.y,wd.x);
  float u=dot(xz,wd), v=dot(xz,wp);
  // gust fronts: stretched across the wind, travelling downwind
  vec2 q=vec2((u-uTime*3.2)*.07, v*.028);
  float warp=fbm(q*.55+vec2(3.1,uTime*.025));
  float n=fbm(q+vec2(warp*1.3,warp*.5));
  float gust=smoothstep(.36,.84,n);
  float roll=sin((u-uTime*4.6)*.28+warp*4.5)*.5+.5;          // long rolling swells
  float cross=fbm(vec2(u*.018-uTime*.04,v*.045))-.5;           // wind meanders sideways
  float s=uWindStr*(.24+gust*.95+roll*.22*(.4+gust));
  vec2 F=wd*s+wp*cross*.38;
  // cursor: blades part around it and are dragged by its motion
  vec2 dm=xz-uMouse.xy; float md=length(dm);
  float mf=uMouse.z*exp(-md*md*.24);
  F+=dm/(md+.15)*mf*1.25+uMouseVel*mf*.18;
  for(int i=0;i<4;i++){
    vec4 r=uRip[i]; if(r.w<=0.) continue;
    vec2 d=xz-r.xy; float l=length(d);
    float ring=exp(-pow(l-r.z*7.5,2.)*.22)*exp(-r.z*.75);
    F+=d/(l+.1)*ring*1.5;
  }
  vec4 st=texture(uState,vUv);
  vec2 b=(st.xy-uEnc.y)*uEnc.x, vel=st.zw;
  if(uDirect>.5){ b=mix(b,F,clamp(uDt*6.,0.,1.)); vel=vec2(0); }
  else{
    float h=uDt*.5;
    for(int i=0;i<2;i++){ vec2 a=17.*(F-b)-3.1*vel; vel+=a*h; b+=vel*h; }
  }
  float cloud=smoothstep(.4,.76,fbm(xz*.02+vec2(uTime*.019,uTime*.008)));
  oState=vec4(b/uEnc.x+uEnc.y,vel);
  oField=vec4(clamp(gust*.7+roll*gust*.3,0.,1.),cloud,vnoise(xz*.09+4.),vnoise(xz*.04+10.));
}`;

/* ---- desire lines: distance to the walked path (revealed up to uReveal) + clearings -> trample map */
const TRAMPLE_FS = `#version 300 es
precision highp float;
uniform vec2 uMapMin, uMapSize;
uniform vec4 uSeg[56];      // segment endpoints a.xy, b.xy (world xz)
uniform float uSegL[56];    // path length at segment start
uniform int uSegN;
uniform float uLen;         // whole path length: alpha stores where along it each mark was made
in vec2 vUv; out vec4 o;
${NOISE}
void main(){
  vec2 xz=uMapMin+vUv*uMapSize;
  float best=1e9, along=0., side=0.; vec2 dir=vec2(1,0);
  for(int i=0;i<56;i++){
    if(i>=uSegN) break;
    vec4 sg=uSeg[i]; vec2 a=sg.xy, ab=sg.zw-sg.xy; float L=max(length(ab),1e-4);
    vec2 ax=xz-a;
    float h=clamp(dot(ax,ab)/(L*L),0.,1.);
    float d=length(ax-ab*h);
    if(d<best){best=d;dir=ab/L;along=uSegL[i]+h*L;side=(ax.x*ab.y-ax.y*ab.x)/L;}
  }
  // one person walked here: alternating footsteps along a narrow line, drawn once for the whole walk.
  // The grass reveals each mark when the scroll reaches it (alpha = where along the walk it was made).
  const float STRIDE=1.85, FOOT=1.55, FW=.85, GAUGE=.3;
  float tr=0., ak=along; vec2 wdir=dir;
  float k0=floor(along/STRIDE);
  for(int j=-1;j<=1;j++){
    float k=k0+float(j); if(k<0.) continue;
    float uk=(k+.5)*STRIDE;
    float lr=mod(k,2.)<.5?-1.:1.;
    float jit=hash12(vec2(k,3.7))-.5;
    vec2 q=vec2(along-uk-jit*.12, side-lr*(GAUGE+jit*.06));
    float toe=lr*(.10+jit*.08);                                 // feet turn slightly out
    q=vec2(q.x*cos(toe)+q.y*sin(toe),-q.x*sin(toe)+q.y*cos(toe));
    float ball=length(vec2((q.x-FOOT*.18)/(FOOT*.34),q.y/(FW*.5)));   // wider ball, narrower heel
    float heel=length(vec2((q.x+FOOT*.3)/(FOOT*.2),q.y/(FW*.4)));
    float a=smoothstep(1.,.4,min(ball,heel))*(.88+.12*vnoise(xz*6.));
    if(a>tr){ tr=a; ak=uk; dir=normalize(wdir+vec2(-wdir.y,wdir.x)*lr*.55+1e-4); }   // a step pushes grass forward and out
  }
  float ln=smoothstep(.6,.05,abs(side))*step(best,1.)*.42;    // the narrow line brushed through
  if(ln>tr){ tr=ln; ak=along; dir=wdir; }
  o=vec4(tr,dir*.5+.5,clamp(ak/uLen,0.,1.));
}`;

const GRASS_VS = `#version 300 es
precision highp float;
${FIELD}
uniform vec2 uGrid; uniform float uNearRef;
uniform vec3 uPA, uPB, uPC, uPD, uDry;
uniform sampler2D uTrample;
uniform float uReveal, uPathLen;
out vec3 vW; out vec3 vN; out float vT; out vec3 vAlb; out float vGust; out float vCloud; out float vOcc;
const int SEG=5;
void main(){
  float fid=float(gl_InstanceID);
  vec2 cell=vec2(mod(fid,uGrid.x),floor(fid/uGrid.x));
  vec3 base=groundPoint((cell+hash22(cell+.17))/uGrid);
  float r1=hash12(cell*1.37+3.1),r2=hash12(cell*2.11+7.7),r3=hash12(cell+11.3),r4=hash12(cell*.71+19.),r5=hash12(cell*3.3+2.);
  float dist=length(uCam-base);
  // near blades are big on screen: thin them out (same look, far less overdraw)
  if(hash12(cell+61.)>clamp(pow(dist/uNearRef,1.6),.32,1.)){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec4 fd=fieldAt(base.xz);
  vec4 tp=textureLod(uTrample,mapUv(base.xz),0.);
  float since=uReveal-tp.a*uPathLen;                        // how long ago the walker passed here
  tp.r*=smoothstep(0.,1.1,since)*mix(1.,.82,smoothstep(1.,9.,since));
  float tr=tp.r; vec2 tdir=tp.gb*2.-1.;
  float patchN=fd.z, clump=hash12(floor(base.xz*1.4)+.5);
  float h=mix(1.05,1.85,r1)*mix(.78,1.18,patchN)*mix(.85,1.1,clump)*mix(1.,.34,tr);
  float w=mix(.04,.07,r2);
  vec2 wb=windAt(base.xz);
  float stiff=mix(.72,1.18,r3);
  float flutter=sin(dot(base.xz,uWind)*1.4-uTime*3.3+r4*1.4)*.04*(.35+fd.x);
  vec2 bv=(hash22(cell+5.5)-.5)*.55+wb*stiff+uWind*flutter;
  bv=mix(bv,tdir*(1.15+r3*.3)+wb*.25,tr);                // walked grass lies down along the path
  float bl=length(bv); float bend=min(bl,1.3); vec2 bd=bv/max(bl,1e-4);
  float fa=r5*6.2831853;
  vec2 wdir=normalize(mix(vec2(cos(fa),sin(fa)),vec2(-bd.y,bd.x),.45*min(bend,1.))+1e-4);
  int vid=gl_VertexID; int seg=vid/2; float side=float(vid-seg*2);
  if(vid>=2*SEG){seg=SEG;side=.5;}
  float t=float(seg)/float(SEG);
  // bend more toward the tip, like a real cantilevered blade
  vec3 p=base; float sl=h/float(SEG);
  for(int i=0;i<SEG;i++){
    if(i>=seg) break;
    float a=min(bend*pow((float(i)+.5)/float(SEG),1.35)*1.15,1.45);
    p+=sl*vec3(bd.x*sin(a),cos(a),bd.y*sin(a));
  }
  float at=min(bend*pow(max(t,.08),1.35)*1.15,1.45);
  vec3 T=vec3(bd.x*sin(at),cos(at),bd.y*sin(at));
  float wid=w*(1.-smoothstep(.4,1.,t)*.94);
  wid=max(wid,.85*dist/uPx*(1.-t*.8));           // keep far blades >= ~1px: no shimmer
  vec3 S=vec3(wdir.x,0.,wdir.y);
  p+=S*(side-.5)*2.*wid;
  vec3 N=cross(S,T);
  N=N/max(length(N),1e-4)+S*(side-.5)*.75+vec3(0.,1e-3,0.);
  N=normalize(N);                  // folded blade cross-section
  float hue=fd.w;
  vec3 alb=mix(uPA,uPB,smoothstep(.15,.9,hue));          // base hue drift, wide and soft
  alb=mix(alb,uPC,smoothstep(.35,.95,patchN)*.8);        // patches melt in, no hard islands
  alb=mix(alb,uPD,smoothstep(.6,1.,hue)*.45);            // gentle highlights
  alb*=mix(.86,1.14,r4);
  alb=mix(alb,uDry,step(.97,r2)*.5);                     // a few lighter tints of the same family
  alb=mix(alb,uPD*1.25,tr*.6);                           // flattened blades show their paler side
  vAlb=alb; vT=t; vW=p; vN=N; vGust=fd.x; vCloud=fd.y;
  vOcc=mix(.62,1.,hash12(cell+77.))*mix(.8,1.,clump);
  gl_Position=uVP*vec4(p,1.);
}`;
const GRASS_FS = `#version 300 es
precision mediump float;
${LIGHT}
in vec3 vW; in vec3 vN; in float vT; in vec3 vAlb; in float vGust; in float vCloud; in float vOcc;
out vec4 o;
void main(){
  vec3 N=vN/max(length(vN),1e-4), V=normalize(uCam-vW), L=uSun;
  if(dot(N,V)<0.) N=-N;
  float t=vT;
  float ao=mix(.14,1.,pow(max(t,1e-3),.85))*vOcc;
  vec3 alb=vAlb*mix(.6,1.,t)*mix(1.,1.22,smoothstep(.7,1.,t));
  float sh=1.-.7*vCloud;
  float ndl=dot(N,L);
  vec3 col=alb*uSunC*clamp(ndl*.6+.4,0.,1.)*sh*ao;
  float back=pow(clamp(dot(V,-L)*.5+.5,1e-4,1.),3.)*clamp(.5-ndl*.5,0.,1.);
  col+=alb*uTrans*uSunC*back*t*1.6*sh;                  // light through the blade
  col+=alb*uSky*(N.y*.4+.6)*ao;
  vec3 H=normalize(L+V);
  float fres=.04+.96*pow(clamp(1.-dot(N,V),1e-4,1.),5.);
  vec3 hueOf=vAlb/max(max(vAlb.r,vAlb.g),max(vAlb.b,1e-3));
  col+=uSunC*mix(vec3(1.),hueOf,.65)*pow(max(dot(N,H),1e-4),48.)*fres*.6*sh*t;   // glint takes the blade's own hue
  col+=uSunC*uSheen*vGust*t*t*sh;                                    // light catching the wind waves
  float d=length(uCam-vW);
  o=vec4(mix(col,uFogC,fogF(d)),d/100.);
}`;

const GROUND_VS = `#version 300 es
precision highp float;
uniform mat4 uVP;
out vec3 vW;
void main(){
  vec2 c=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.;
  vW=vec3(c.x*140.,-.01,c.y*140.-20.);
  gl_Position=uVP*vec4(vW,1.);
}`;
const GROUND_FS = `#version 300 es
precision highp float;
${FIELD.replace('uniform vec3 uBaseCam, uCam;','uniform vec3 uBaseCam;')}
${LIGHT}
in vec3 vW; out vec4 o;
void main(){
  float n=vnoise(vW.xz*.8)*.6+vnoise(vW.xz*3.3)*.4;
  vec3 alb=uGround*mix(.7,1.2,n);
  float sh=1.-.7*fieldAt(vW.xz).y;
  vec3 col=alb*(uSunC*.35*sh+uSky*.5);
  float d=length(uCam-vW);
  o=vec4(mix(col,uFogC,fogF(d)),d/100.);
}`;

const MOTE_VS = `#version 300 es
precision highp float;
uniform mat4 uVP; uniform float uPx, uTime, uFade; uniform vec2 uWind; uniform vec3 uBoxMin, uBoxSize, uMoteC;
out float vA; out float vBokeh; out vec3 vC;
${NOISE}
void main(){
  float fi=float(gl_VertexID); vec2 k=vec2(fi,7.13);
  float r1=hash12(k),r2=hash12(k+1.7),r3=hash12(k+3.1),r4=hash12(k+5.9);
  bool bokeh=gl_VertexID<36;
  float speed=bokeh?.22:mix(.45,1.1,r4);
  vec2 f=fract(vec2(r1,r2)+uWind*uTime*speed*.6/uBoxSize.xz);
  vec3 p=vec3(uBoxMin.x+f.x*uBoxSize.x,0.,uBoxMin.z+f.y*uBoxSize.z);
  p.y=bokeh?mix(7.,12.,r3):mix(1.,2.6,r3);
  p+=vec3(sin(uTime*.6+r4*30.),sin(uTime*.8+r1*20.)*.5,cos(uTime*.5+r2*25.))*(bokeh?.6:.3);
  vec4 cp=uVP*vec4(p,1.);
  gl_Position=cp;
  gl_PointSize=clamp((bokeh?mix(.5,1.2,r4):mix(.07,.12,r4))*uPx/cp.w,3.,400.);
  float edge=smoothstep(0.,.06,f.x)*smoothstep(1.,.94,f.x)*smoothstep(0.,.06,f.y)*smoothstep(1.,.94,f.y);
  float blink=pow(.5+.5*sin(uTime*(.6+r2*.9)+r3*40.),4.);          // slow firefly pulse
  vA=edge*uFade*(bokeh?mix(.015,.04,r1):blink*1.6);
  vBokeh=bokeh?1.:0.;
  vC=mix(uMoteC,vec3(1.),r1*.35);
}`;
const MOTE_FS = `#version 300 es
precision mediump float;
in float vA; in float vBokeh; in vec3 vC; out vec4 o;
void main(){
  float d=length(gl_PointCoord-.5)*2.;
  if(d>1.) discard;
  float a=vBokeh>.5?smoothstep(1.,.84,d)*(.6+.4*smoothstep(.4,.95,d)):exp(-d*d*6.)*(1.-d);
  o=vec4(vC*a*vA*2.,0.);
}`;

const FS_VS = `#version 300 es
out vec2 vUv;
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const COMP_FS = `#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform vec2 uRes;
uniform float uTime, uIntro, uExposure, uSat;
uniform vec3 uShadowT, uHiT, uIntroC;
uniform float uVig, uGrain;
in vec2 vUv; out vec4 o;
float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float lu(vec3 c){float l=dot(c,vec3(.2126,.7152,.0722));return l/(1.+l);}
vec3 agxContrast(vec3 x){vec3 x2=x*x,x4=x2*x2;return 15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232;}
vec3 agx(vec3 c){
  const mat3 m=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);
  const mat3 mi=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);
  const float lo=-12.47393,hi=4.026069;
  c=m*max(c,1e-10); c=clamp(log2(c),lo,hi); c=(c-lo)/(hi-lo);
  c=agxContrast(c);
  c=clamp((c-.5)*1.12+.5,0.,1.);                   // a little more bite
  float l=dot(c,vec3(.2126,.7152,.0722));
  c=l+(c-l)*uSat;
  return clamp(mi*c,0.,1.);
}
void main(){
  vec2 uv=vUv, px=1./uRes, dc=uv-.5;
  // FXAA: smooths stair-stepped blade edges in one cheap pass (luma taken after a soft tonemap)
  vec3 cM=texture(uScene,uv).rgb;
  vec3 cNW=texture(uScene,uv+vec2(-px.x,-px.y)).rgb, cNE=texture(uScene,uv+vec2(px.x,-px.y)).rgb;
  vec3 cSW=texture(uScene,uv+vec2(-px.x,px.y)).rgb,  cSE=texture(uScene,uv+vec2(px.x,px.y)).rgb;
  float lM=lu(cM),lNW=lu(cNW),lNE=lu(cNE),lSW=lu(cSW),lSE=lu(cSE);
  float lMin=min(lM,min(min(lNW,lNE),min(lSW,lSE))), lMax=max(lM,max(max(lNW,lNE),max(lSW,lSE)));
  vec3 c=cM;
  float range=lMax-lMin;
  if(range>max(.05,lMax*.2)){                       // only real stair-stepped edges, never the grass texture
    vec2 dir=vec2(-((lNW+lNE)-(lSW+lSE)),(lNW+lSW)-(lNE+lSE));
    float red=max((lNW+lNE+lSW+lSE)*.03125,1./128.);
    dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+red),-1.5,1.5)*px;   // short reach: smooths a step, keeps detail
    vec3 A=.5*(texture(uScene,uv-dir*(1./6.)).rgb+texture(uScene,uv+dir*(1./6.)).rgb);
    vec3 B=A*.5+.25*(texture(uScene,uv-dir*.5).rgb+texture(uScene,uv+dir*.5).rgb);
    float lB=lu(B);
    c=mix(cM,(lB<lMin||lB>lMax)?A:B,.8);
  }
  // light contrast-adaptive sharpening from the diagonal taps already fetched: crisp blades, no halos
  vec3 nb=(cNW+cNE+cSW+cSE)*.25;
  float amt=.35*(1.-smoothstep(.1,.45,range));      // sharpen calm areas more than hard edges
  c=max(c+(c-nb)*amt,0.);
  c=agx(c*uExposure);
  float lum=dot(c,vec3(.2126,.7152,.0722));
  // soft ceiling: gusts may brighten the field, never wash it out to a pale sheet
  float lc=lum<.34?lum:.34+(lum-.34)*.3/(1.+(lum-.34)*2.);
  c*=lc/max(lum,1e-4); lum=lc;
  c*=mix(uShadowT,uHiT,smoothstep(.12,.7,lum));   // filmic split-tone
  // cinematic vignette: a clear centre falling away to near-black corners, slightly oval like a lens
  float vr=length(dc*vec2(1.,1.12));
  float vg=smoothstep(.82,.18,vr);
  c*=mix(uVig,1.,vg*vg*(3.-2.*vg));
  c=mix(uIntroC,c,uIntro);
  c+=(h12(uv*uRes+fract(uTime*7.3)*91.)-.5)*uGrain;
  o=vec4(c,1.);
}`;

/* ================================================================ GL helpers */
function compile(type, src){
  const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + '\n' + src.split('\n').map((l,i)=>(i+1)+': '+l).join('\n'));
  return s;
}
function program(vs, fs){
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const cache = {};
  return {p, u: n => (n in cache) ? cache[n] : (cache[n] = gl.getUniformLocation(p, n))};
}
let P;
try {
  P = {
    sim: program(FS_VS, SIM_FS), trample: program(FS_VS, TRAMPLE_FS),
    grass: program(GRASS_VS, GRASS_FS), ground: program(GROUND_VS, GROUND_FS),
    mote: program(MOTE_VS, MOTE_FS), comp: program(FS_VS, COMP_FS),
  };
} catch (e) { console.error(e); document.documentElement.classList.add('no-gl'); return; }
gl.bindVertexArray(gl.createVertexArray());

const HDR = FLOAT ? gl.RGBA16F : gl.RGBA8;
const FMT = {[gl.RGBA16F]:[gl.RGBA, gl.HALF_FLOAT], [gl.RGBA8]:[gl.RGBA, gl.UNSIGNED_BYTE], [gl.R11F_G11F_B10F]:[gl.RGB, gl.HALF_FLOAT]};
function texture(w, h, fmt = HDR){
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, fmt, w, h, 0, FMT[fmt][0], FMT[fmt][1], null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
function target(w, h, fmt){
  const t = texture(w, h, fmt), fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  return {t, fb, w, h};
}
function maxSamples(fmt){
  try { const s = gl.getInternalformatParameter(gl.RENDERBUFFER, fmt, gl.SAMPLES); return s && s.length ? Math.min(4, s[0]) : 0; }
  catch { return 0; }
}
const COLOR = FLOAT && maxSamples(gl.R11F_G11F_B10F) >= 2 ? gl.R11F_G11F_B10F : HDR;
const QS = new URLSearchParams(location.search);
const MAXS = maxSamples(COLOR);
let SAMPLES = 0;
let T = null;
const trash = [];
function makeTargets(w, h){
  if (T) { trash.push(T); }
  const msFB = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, msFB);
  const msColor = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, msColor);
  gl.renderbufferStorageMultisample(gl.RENDERBUFFER, SAMPLES, COLOR, w, h);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, msColor);
  const msDepth = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, msDepth);
  gl.renderbufferStorageMultisample(gl.RENDERBUFFER, SAMPLES, gl.DEPTH_COMPONENT24, w, h);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, msDepth);
  const down = [null], up = [null];
  T = {msFB, msColor, msDepth, scene: target(w, h, COLOR), down, up, w, h};
}
function freeTrash(){
  while (trash.length) {
    const o = trash.pop();
    gl.deleteFramebuffer(o.msFB); gl.deleteRenderbuffer(o.msColor); gl.deleteRenderbuffer(o.msDepth);
    [o.scene, ...o.down, ...o.up].forEach(r => { if (r) { gl.deleteTexture(r.t); gl.deleteFramebuffer(r.fb); } });
  }
}

/* wind map: ping-pong spring state + a shared field texture (gust, cloud) written via MRT */
const MAP = 384;
const ENC = FLOAT ? [1, 0] : [5, .5];
const TR = target(MAP, MAP, gl.RGBA8);
gl.bindFramebuffer(gl.FRAMEBUFFER, TR.fb); gl.clearColor(0,.5,.5,1); gl.clear(gl.COLOR_BUFFER_BIT);
const SIM = (() => {
  const field = texture(MAP, MAP, HDR);
  const mk = () => {
    const t = texture(MAP, MAP, HDR), fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, field, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    gl.clearColor(ENC[1], ENC[1], 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    return {t, fb};
  };
  return {field, a: mk(), b: mk()};
})();

/* ================================================================ math */
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], norm=a=>{const l=Math.hypot(...a);return [a[0]/l,a[1]/l,a[2]/l];};
function persp(f,a,n,fa){const t=1/Math.tan(f/2);return [t/a,0,0,0, 0,t,0,0, 0,0,(fa+n)/(n-fa),-1, 0,0,2*fa*n/(n-fa),0];}
function lookAt(e,c,u){const z=norm(sub(e,c)),x=norm(cross(u,z)),y=cross(z,x);
  return [x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0, -dot(x,e),-dot(y,e),-dot(z,e),1];}
function mul(a,b){const o=new Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s;}return o;}
function xform(m,v){const o=[0,0,0,0];for(let r=0;r<4;r++)o[r]=m[r]*v[0]+m[4+r]*v[1]+m[8+r]*v[2]+m[12+r]*v[3];return o;}
function inv(m){
  const [a00,a01,a02,a03,a10,a11,a12,a13,a20,a21,a22,a23,a30,a31,a32,a33]=m;
  const b00=a00*a11-a01*a10,b01=a00*a12-a02*a10,b02=a00*a13-a03*a10,b03=a01*a12-a02*a11,b04=a01*a13-a03*a11,b05=a02*a13-a03*a12,
        b06=a20*a31-a21*a30,b07=a20*a32-a22*a30,b08=a20*a33-a23*a30,b09=a21*a32-a22*a31,b10=a21*a33-a23*a31,b11=a22*a33-a23*a32;
  const d=1/(b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06);
  return [(a11*b11-a12*b10+a13*b09)*d,(a02*b10-a01*b11-a03*b09)*d,(a31*b05-a32*b04+a33*b03)*d,(a22*b04-a21*b05-a23*b03)*d,
          (a12*b08-a10*b11-a13*b07)*d,(a00*b11-a02*b08+a03*b07)*d,(a32*b02-a30*b05-a33*b01)*d,(a20*b05-a22*b02+a23*b01)*d,
          (a10*b10-a11*b08+a13*b06)*d,(a01*b08-a00*b10-a03*b06)*d,(a30*b04-a31*b02+a33*b00)*d,(a21*b02-a20*b04-a23*b00)*d,
          (a11*b07-a10*b09-a12*b06)*d,(a00*b09-a01*b07+a02*b06)*d,(a31*b01-a30*b03-a32*b00)*d,(a20*b03-a21*b01+a22*b00)*d];
}
function groundHit(invVP, eye, nx, ny){
  const f = xform(invVP, [nx,ny,1,1]); const p=[f[0]/f[3],f[1]/f[3],f[2]/f[3]]; const d=norm(sub(p,eye));
  const dy=Math.min(d[1],-.06), t=-eye[1]/dy; return [eye[0]+d[0]*t, eye[2]+d[2]*t];
}

/* ================================================================ scene setup */
const FOV = 36*Math.PI/180, NDC_LO = [-1.07,-1.24], NDC_HI = [1.07,1.04];
const TARGET = [0,0,-5], EYE = [0,10.5,12], EYE0 = [0,7.5,9];
const FOGD = .006;
/* PALETTES are defined below the scene setup; PAL holds the live (blended) values */
// quality ladder: [device-pixel cap, blade density]
const LEVELS = [[1,1,4],[1,1,2],[1,.9,0],[.9,.82,0],[.8,.72,0],[.7,.62,0],[.6,.52,0],[.5,.44,0]];
const TQ = gl.getExtension('EXT_disjoint_timer_query_webgl2');
let level = QS.has('q') ? +QS.get('q') : SOFTWARE ? LEVELS.length-1 : navigator.hardwareConcurrency <= 4 ? 4 : 2, minLevel = 0;
let still = SOFTWARE, stillQueued = false, slowRun = 0;
function drawStill(){ if (stillQueued) return; stillQueued = true; requestAnimationFrame(t => { stillQueued = false; frame(t); }); }
let cssW = 1, cssH = 1, grid = [1,1], baseInv, mapMin = [0,0], mapSize = [1,1];
let boxMin = [0,0,0], boxSize = [1,1,1], focusDist = 24;

/* ================================================================ desire lines
   One worn path enters from the bottom and walks to three clearings, one per project.
   Laid out in the base camera's screen space (right half, away from the text), projected to the ground. */
const PATH = {seg:new Float32Array(56*4), segL:new Float32Array(56), n:0, len:0, arrive:[0,0,0], clear:[[0,0],[0,0],[0,0]]};
const path = {reveal:0, drawn:-1, dirty:true};
let settle = 3;   // first frames: blades start already leaning in the wind, so the field never swings over in unison
function buildPath(){
  const W = (x, y) => groundHit(baseInv, EYE, x, y);
  const narrow = cssW < 760;
  const C = narrow ? [[.35,-.35],[-.1,.05],[.3,.45]] : [[.45,-.5],[.12,-.02],[.52,.42]];
  const ctrl = [[-.02,-1.3],[.2,-.95],C[0],[.38,-.22],C[1],[.3,.16],C[2]];
  const keyIdx = [2,4,6];
  const pts = ctrl.map(([x,y]) => W(x,y));
  // Catmull-Rom through the control points, with a slow meander so it reads as walked, not drawn
  const out = [], marks = [];
  for (let i = 0; i < pts.length-1; i++) {
    const p0 = pts[Math.max(0,i-1)], p1 = pts[i], p2 = pts[i+1], p3 = pts[Math.min(pts.length-1,i+2)];
    const N = 9;
    for (let k = 0; k < N; k++) {
      const t = k/N, t2 = t*t, t3 = t2*t;
      const f = j => .5*((2*p1[j]) + (-p0[j]+p2[j])*t + (2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2 + (-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3);
      out.push([f(0), f(1)]);
    }
    if (keyIdx.includes(i+1)) marks.push(out.length);
  }
  out.push(pts[pts.length-1]);
  for (let i = 1; i < out.length-1; i++) {                       // meander sideways
    const a = out[i-1], b = out[i+1], dx = b[0]-a[0], dz = b[1]-a[1], l = Math.hypot(dx,dz) || 1;
    const m = Math.sin(i*.9)*.35 + Math.sin(i*2.3+1.7)*.12;
    out[i] = [out[i][0] - dz/l*m, out[i][1] + dx/l*m];
  }
  const n = Math.min(56, out.length-1); let L = 0;
  for (let i = 0; i < n; i++) {
    const a = out[i], b = out[i+1];
    PATH.seg.set([a[0],a[1],b[0],b[1]], i*4); PATH.segL[i] = L; L += Math.hypot(b[0]-a[0], b[1]-a[1]);
  }
  const lenAt = idx => { let l = 0; for (let i = 0; i < Math.min(idx, n); i++) l += Math.hypot(out[i+1][0]-out[i][0], out[i+1][1]-out[i][1]); return l; };
  PATH.n = n; PATH.len = L; PATH.arrive = marks.map(lenAt); PATH.clear = keyIdx.map(i => pts[i]);
  path.dirty = true;
}
// scroll position (in screens) -> how far along the path we have walked
function pathAt(sf){
  const A = PATH.arrive;
  if (sf <= 0) return 0;
  if (sf < 1) return A[0]*easeIO(sf);
  if (sf < 2) return A[0] + (A[1]-A[0])*easeIO(sf-1);
  if (sf < 3) return A[1] + (A[2]-A[1])*easeIO(sf-2);
  return PATH.len;
}
function easeIO(x){ x = Math.min(1, Math.max(0, x)); return x*x*(3-2*x); }
const clearArr = new Float32Array(12);
function drawTrample(){
  path.drawn = path.reveal; path.dirty = false;
  for (let i = 0; i < 3; i++) {
    const grow = easeIO((path.reveal - PATH.arrive[i] + .6)/2.2);
    clearArr.set([PATH.clear[i][0], PATH.clear[i][1], 2.3*grow, 0], i*4);
  }
  gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, TR.fb); gl.viewport(0, 0, MAP, MAP);
  const pr = P.trample; gl.useProgram(pr.p);
  gl.uniform2fv(pr.u('uMapMin'), mapMin); gl.uniform2fv(pr.u('uMapSize'), mapSize);
  gl.uniform4fv(pr.u('uSeg'), PATH.seg); gl.uniform1fv(pr.u('uSegL'), PATH.segL);
  gl.uniform1i(pr.u('uSegN'), PATH.n); gl.uniform1f(pr.u('uLen'), PATH.len);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function resize(){
  cssW = innerWidth; cssH = innerHeight;
  let [cap, dens, ms] = LEVELS[level];
  if (QS.has('d')) dens = +QS.get('d'); if (QS.has('s')) cap = +QS.get('s'); if (QS.has('ms')) ms = +QS.get('ms');
  SAMPLES = Math.min(ms, MAXS);
  const dpr = cap;   // render scale in CSS px: crisp at 1, never above
  const w = Math.round(cssW*dpr), h = Math.round(cssH*dpr);
  canvas.width = w; canvas.height = h;
  makeTargets(w, h);
  const aspect = cssW/cssH;
  const sx = (NDC_HI[0]-NDC_LO[0])/2, sy = (NDC_HI[1]-NDC_LO[1])/2;
  const n = Math.min(cssW*cssH, 1.6e6)*sx*sy/12.5*dens;
  const cols = Math.round(Math.sqrt(n*aspect*sx/sy)); grid = [cols, Math.round(n/cols)];
  baseInv = inv(mul(persp(FOV, aspect, .1, 220), lookAt(EYE, TARGET, [0,1,0])));
  const c = [[NDC_LO[0],NDC_LO[1]],[NDC_HI[0],NDC_LO[1]],[NDC_HI[0],NDC_HI[1]],[NDC_LO[0],NDC_HI[1]]].map(([x,y]) => groundHit(baseInv, EYE, x*1.08, y*1.08));
  const xs = c.map(p=>p[0]), zs = c.map(p=>p[1]);
  mapMin = [Math.min(...xs), Math.min(...zs)];
  mapSize = [Math.max(...xs)-mapMin[0], Math.max(...zs)-mapMin[1]];
  const zMin = Math.max(mapMin[1], -40);
  boxMin = [mapMin[0]*.6, 0, zMin]; boxSize = [mapSize[0]*.6, 1, mapMin[1]+mapSize[1]-zMin];
  const f = groundHit(baseInv, EYE, 0, .12);
  focusDist = Math.hypot(f[0]-EYE[0], EYE[1], f[1]-EYE[2]);
  buildPath();
}
let resizeTimer = 0;
addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { resize(); if (still) drawStill(); }, 120); });
let scrollTimer = 0;
addEventListener('scroll', () => { if (!still) return; clearTimeout(scrollTimer); scrollTimer = setTimeout(drawStill, 140); }, {passive:true});
resize();

/* ================================================================ interaction */
const ptr = {x:0, y:0, sx:0, sy:0, inside:false, last:0};
const mouse = {x:0, z:0, tx:0, tz:0, str:0, vx:0, vz:0, init:false};
const ripples = [];
let curInvVP = baseInv, curEye = EYE;
const pointerWorld = e => groundHit(curInvVP, curEye, e.clientX/cssW*2-1, 1-e.clientY/cssH*2);
addEventListener('pointermove', e => {
  ptr.x = e.clientX/cssW*2-1; ptr.y = e.clientY/cssH*2-1; ptr.inside = true;
  const [x,z] = pointerWorld(e);
  const now = performance.now(), dt = Math.max(.008, (now - (ptr.last || now - 16))/1000); ptr.last = now;
  if (!mouse.init) { mouse.x = mouse.tx = x; mouse.z = mouse.tz = z; mouse.init = true; }
  const k = .25;
  mouse.vx += (Math.max(-10,Math.min(10,(x-mouse.tx)/dt)) - mouse.vx)*k;
  mouse.vz += (Math.max(-10,Math.min(10,(z-mouse.tz)/dt)) - mouse.vz)*k;
  mouse.tx = x; mouse.tz = z;
}, {passive:true});
document.addEventListener('pointerleave', () => ptr.inside = false);
addEventListener('blur', () => ptr.inside = false);
addEventListener('pointerdown', e => {
  if (e.target.closest && e.target.closest('a,button')) return;
  const [x,z] = pointerWorld(e);
  ripples.unshift({x, z, age:0}); ripples.length = Math.min(ripples.length, 4);
});

/* ================================================================ palettes
   Each one is built on a classic colour scheme. Albedos are linear (physically lit),
   swatches show the 60 / 30 / 10 split the eye actually sees: dominant, secondary, accent. */
const PALETTES = [
  { id:'moon', name:'Moonlight', theory:'Monochromatic',
    sw:['#1b2340','#33436a','#aab7d8'],
    a:[.024,.03,.058], b:[.042,.054,.098], c:[.014,.019,.04], d:[.095,.108,.15], dry:[.11,.125,.17],
    trans:[1.05,1.2,1.5], sun:[-.34,.52,-.78], sunC:[1.75,1.95,2.45], sky:[.1,.125,.22], fog:[.045,.055,.1], ground:[.004,.005,.012],
    shadowT:[.94,.98,1.07], hiT:[1.02,1.02,1.03], exposure:1.23, sat:.74, mote:[.62,.78,1.], introC:[.02,.03,.06],
    sheen:[.035,.042,.065], moteN:46, vig:.08, grain:.014,
    ink:'#eaf0ff', soft:'rgba(226,234,255,.74)', shade:'rgba(2,6,20,.6)' },
  { id:'dusk', name:'Dusk Violet', theory:'Analogous cool',
    sw:['#33275f','#2c3f72','#2a6470'],
    a:[.045,.035,.16], b:[.09,.05,.23], c:[.02,.08,.15], d:[.07,.08,.2], dry:[.15,.12,.3],
    trans:[1.4,1.25,1.7], sun:[-.5,.42,-.75], sunC:[3.,2.35,2.5], sky:[.26,.3,.6], fog:[.2,.2,.42], ground:[.015,.012,.04],
    shadowT:[.9,.98,1.1], hiT:[1.08,1.,.9], exposure:1.0, sat:1.1, mote:[1.,.72,.4], introC:[.08,.07,.14],
    sheen:[.05,.047,.04], moteN:0, vig:.85, grain:.008,
    ink:'#f4f1ff', soft:'rgba(240,236,255,.74)', shade:'rgba(14,8,32,.5)' },
  { id:'golden', name:'Golden Hour', theory:'Analogous warm',
    sw:['#5f6b26','#8c7d2e','#b08a3a'],
    a:[.05,.085,.014], b:[.13,.14,.03], c:[.03,.075,.018], d:[.24,.19,.055], dry:[.28,.23,.07],
    trans:[1.6,1.3,.5], sun:[-.55,.3,-.78], sunC:[3.7,2.4,1.25], sky:[.26,.34,.56], fog:[.45,.38,.3], ground:[.03,.024,.01],
    shadowT:[.92,.97,1.08], hiT:[1.08,1.,.88], exposure:1.1, sat:1.08, mote:[1.,.8,.45], introC:[.95,.88,.74],
    sheen:[.05,.047,.04], moteN:0, vig:.85, grain:.008,
    ink:'#fff7ea', soft:'rgba(255,246,230,.8)', shade:'rgba(40,26,6,.5)' },
  { id:'nordic', name:'Nordic Morning', theory:'Analogous cool, low chroma',
    sw:['#56705f','#457176','#8ea89a'],
    a:[.045,.085,.06], b:[.035,.09,.095], c:[.02,.055,.05], d:[.11,.14,.125], dry:[.13,.16,.15],
    trans:[1.2,1.4,1.25], sun:[-.3,.62,-.72], sunC:[2.7,2.65,2.45], sky:[.42,.5,.66], fog:[.46,.5,.58], ground:[.014,.02,.02],
    shadowT:[.94,.99,1.06], hiT:[1.03,1.,.96], exposure:1.25, sat:.96, mote:[.92,.96,1.], introC:[.9,.93,.95],
    sheen:[.05,.047,.04], moteN:0, vig:.85, grain:.008,
    ink:'#f3f8f6', soft:'rgba(240,248,245,.8)', shade:'rgba(10,24,22,.5)' },
  { id:'lagoon', name:'Deep Lagoon', theory:'Analogous blue-green',
    sw:['#0e4f55','#1b6470','#3f8a8c'],
    a:[.004,.042,.085], b:[.008,.07,.12], c:[.006,.03,.075], d:[.02,.1,.14], dry:[.04,.13,.16],
    trans:[1.8,1.15,.75], sun:[-.6,.26,-.76], sunC:[3.1,2.0,1.35], sky:[.1,.26,.52], fog:[.1,.17,.25], ground:[.006,.014,.02],
    shadowT:[.86,1.,1.12], hiT:[1.13,.98,.84], exposure:.98, sat:1.12, mote:[1.,.55,.2], introC:[.04,.08,.1],
    sheen:[.05,.047,.04], moteN:0, vig:.85, grain:.008,
    ink:'#fff2e8', soft:'rgba(255,240,228,.78)', shade:'rgba(2,18,22,.55)' },
];
const BLEND_KEYS = ['a','b','c','d','dry','trans','sun','sunC','sky','fog','ground','shadowT','hiT','exposure','sat','mote','introC','sheen','moteN','vig','grain'];
const clonePal = p => Object.fromEntries(BLEND_KEYS.map(k => [k, Array.isArray(p[k]) ? p[k].slice() : p[k]]));
let palIndex = Math.max(0, PALETTES.findIndex(p => p.id === QS.get('palette')));   // Moonlight unless ?palette= is given
const PAL = clonePal(PALETTES[palIndex]);
{ const p = PALETTES[palIndex], st = document.documentElement.style;
  st.setProperty('--ink', p.ink); st.setProperty('--soft', p.soft); st.setProperty('--shade', p.shade); }

/* ================================================================ frame */
const ripArr = new Float32Array(16);
const t0 = performance.now();
let lastCb = t0, cbN = 0, cbS = [], halfRate = false, flip = false;
let prev = t0, gpuS = [], queries = [];

function setField(pr, s){
  gl.useProgram(pr.p);
  const u = pr.u;
  gl.uniformMatrix4fv(u('uVP'), false, s.vp);
  gl.uniformMatrix4fv(u('uBaseInv'), false, baseInv);
  gl.uniform3fv(u('uBaseCam'), EYE); gl.uniform3fv(u('uCam'), s.eye);
  gl.uniform2fv(u('uNdcLo'), NDC_LO); gl.uniform2fv(u('uNdcHi'), NDC_HI); gl.uniform1f(u('uPx'), s.px); gl.uniform1f(u('uTime'), s.time);
  gl.uniform2fv(u('uMapMin'), mapMin); gl.uniform2fv(u('uMapSize'), mapSize);
  gl.uniform2fv(u('uWind'), s.wind); gl.uniform2fv(u('uEnc'), ENC);
  gl.uniform3fv(u('uSun'), norm(PAL.sun)); gl.uniform3fv(u('uSunC'), PAL.sunC); gl.uniform3fv(u('uSky'), PAL.sky);
  gl.uniform3fv(u('uFogC'), PAL.fog); gl.uniform1f(u('uFogD'), FOGD);
  gl.uniform3fv(u('uTrans'), PAL.trans); gl.uniform3fv(u('uGround'), PAL.ground);
  gl.uniform3fv(u('uPA'), PAL.a); gl.uniform3fv(u('uPB'), PAL.b); gl.uniform3fv(u('uPC'), PAL.c);
  gl.uniform3fv(u('uPD'), PAL.d); gl.uniform3fv(u('uDry'), PAL.dry); gl.uniform3fv(u('uSheen'), PAL.sheen);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.state); gl.uniform1i(u('uState'), 0);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, SIM.field); gl.uniform1i(u('uField'), 1);
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, TR.t); gl.uniform1i(u('uTrample'), 2);
}
function bindTex(pr, name, unit, t){ gl.activeTexture(gl.TEXTURE0+unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(pr.u(name), unit); }
const smooth = (a, b, k) => a + (b - a)*k;

function frame(now){
  // pacing: on high-refresh screens (120/144 Hz) draw every other refresh, ~60-72 fps, half the GPU work
  const cb = now - lastCb; lastCb = now;
  if (cbN < 60) { cbS.push(cb); if (++cbN === 60) { cbS.sort((a,b)=>a-b); halfRate = cbS[30] < 10.5; } }
  if (!still && halfRate && (flip = !flip)) { requestAnimationFrame(frame); return; }
  freeTrash();
  const rawDt = (now - prev)/1000; prev = now;
  const dt = Math.min(1/30, rawDt);
  const real = (now - t0)/1000;
  const time = reduce ? 30 + real*.1 : 30 + real;
  const intro = reduce || still ? 1 : Math.min(1, real/3.6);
  const ease = 1 - Math.pow(1 - intro, 3);

  // keep it smooth: measure real GPU time when the browser allows it, otherwise frame time.
  // Background tabs and throttled frames are ignored, so a hidden tab never lowers quality.
  if (TQ) {
    while (queries.length && gl.getQueryParameter(queries[0], gl.QUERY_RESULT_AVAILABLE)) {
      const q = queries.shift();
      if (!gl.getParameter(TQ.GPU_DISJOINT_EXT)) gpuS.push(gl.getQueryParameter(q, gl.QUERY_RESULT)/1e6);
      gl.deleteQuery(q);
    }
  } else if (rawDt < .1 && !document.hidden) gpuS.push(rawDt*1000);
  if (!still && real > 3 && !document.hidden) {
    slowRun = rawDt > .07 ? slowRun + 1 : Math.max(0, slowRun - 2);   // ~14 fps or worse, sustained
    if (slowRun > 24) { if (level < LEVELS.length-1) { level = LEVELS.length-1; resize(); slowRun = 0; } else still = true; }
  }
  if (!still && real > 1.5 && gpuS.length >= 40 && (!QS.has('q') || QS.has('debug'))) {
    gpuS.sort((x,y)=>x-y); const med = gpuS[gpuS.length>>1]; gpuS = [];
    if (QS.has('debug')) window.__perf = {level, gpuMs: +med.toFixed(2), w: T.w, map: mapSize.map(v => +v.toFixed(1)), len: +PATH.len.toFixed(1)};
    const slow = TQ ? med > 11 : med > 19, fast = TQ ? med < 5 : false;
    if (QS.has('q')) {}
    else if (slow && level < LEVELS.length-1) { minLevel = level + 1; level++; resize(); }
    else if (slow && med > (TQ ? 40 : 60)) still = true;
    else if (fast && level > minLevel) { level--; resize(); }
  }
  let query = null;
  if (TQ && queries.length < 4) { query = gl.createQuery(); gl.beginQuery(TQ.TIME_ELAPSED_EXT, query); }

  // wind slowly veers and breathes
  const ang = -.3 + .28*Math.sin(time*.027) + .08*Math.sin(time*.071);
  const wind = [Math.cos(ang), Math.sin(ang)];
  const str = .9 + .12*Math.sin(time*.09) + .06*Math.sin(time*.23+1.3);

  // camera: a slow drone hover
  const k = 1 - Math.pow(.12, dt);
  ptr.sx = smooth(ptr.sx, ptr.inside ? ptr.x : 0, k*.6); ptr.sy = smooth(ptr.sy, ptr.inside ? ptr.y : 0, k*.6);
  const m = reduce ? 0 : 1;
  const eye = [
    EYE0[0]+(EYE[0]-EYE0[0])*ease + (ptr.sx*.9 + Math.sin(time*.06)*.45)*m,
    EYE0[1]+(EYE[1]-EYE0[1])*ease + Math.sin(time*.045)*.22*m,
    EYE0[2]+(EYE[2]-EYE0[2])*ease + (ptr.sy*.6 + Math.sin(time*.037)*.3)*m,
  ];
  const tgt = [TARGET[0] + ptr.sx*.4*m, 0, TARGET[2] + ptr.sy*.25*m];
  const vp = mul(persp(FOV, cssW/cssH, .1, 220), lookAt(eye, tgt, [0,1,0]));
  curInvVP = inv(vp); curEye = eye;

  // cursor influence
  mouse.x = smooth(mouse.x, mouse.tx, 1 - Math.pow(.002, dt)); mouse.z = smooth(mouse.z, mouse.tz, 1 - Math.pow(.002, dt));
  const speed = Math.hypot(mouse.vx, mouse.vz);
  mouse.str = smooth(mouse.str, ptr.inside ? Math.min(1, .5 + speed*.12) : 0, 1 - Math.pow(.05, dt));
  mouse.vx *= Math.pow(.08, dt); mouse.vz *= Math.pow(.08, dt);
  ripArr.fill(0);
  for (let i = ripples.length-1; i >= 0; i--) { ripples[i].age += dt; if (ripples[i].age > 6) ripples.splice(i,1); }
  ripples.forEach((r,i) => ripArr.set([r.x, r.z, r.age, 1], i*4));

  // scroll: the path walks on to the next clearing as each project arrives
  const stepF = scrollY / innerHeight;
  const goal = pathAt(stepF);
  path.reveal += (goal - path.reveal) * (reduce || still ? 1 : 1 - Math.pow(.25, dt));
  const dim = 1 - .5*Math.min(1, Math.max(0, stepF - 4.3));          // quieter field behind about + contact
  if (path.dirty) drawTrample();

  // ---- 1. wind simulation
  gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, SIM.b.fb); gl.viewport(0, 0, MAP, MAP);
  gl.useProgram(P.sim.p);
  bindTex(P.sim, 'uState', 0, SIM.a.t);
  gl.uniform2fv(P.sim.u('uMapMin'), mapMin); gl.uniform2fv(P.sim.u('uMapSize'), mapSize);
  gl.uniform2fv(P.sim.u('uWind'), wind); gl.uniform2fv(P.sim.u('uEnc'), ENC);
  gl.uniform2f(P.sim.u('uMouseVel'), mouse.vx, mouse.vz);
  gl.uniform4f(P.sim.u('uMouse'), mouse.x, mouse.z, mouse.str, 0);
  gl.uniform4fv(P.sim.u('uRip'), ripArr);
  gl.uniform1f(P.sim.u('uTime'), time); gl.uniform1f(P.sim.u('uDt'), still || settle > 0 ? 1 : reduce ? dt*.1 : dt);
  gl.uniform1f(P.sim.u('uWindStr'), str); gl.uniform1f(P.sim.u('uDirect'), FLOAT && !still && settle <= 0 ? 0 : 1);
  if (settle > 0) settle--;
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  [SIM.a, SIM.b] = [SIM.b, SIM.a];

  // ---- 2. scene (linear HDR, depth in alpha)
  const px = T.h / (2*Math.tan(FOV/2));
  const S = {vp, eye, px, time, wind, state: SIM.a.t};
  gl.bindFramebuffer(gl.FRAMEBUFFER, T.msFB); gl.viewport(0, 0, T.w, T.h);
  gl.clearColor(PAL.fog[0], PAL.fog[1], PAL.fog[2], 1); gl.clearDepth(1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.CULL_FACE);

  setField(P.ground, S); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  setField(P.grass, S);
  gl.uniform2fv(P.grass.u('uGrid'), grid);
  gl.uniform1f(P.grass.u('uNearRef'), focusDist*.95);
  gl.uniform1f(P.grass.u('uReveal'), path.reveal); gl.uniform1f(P.grass.u('uPathLen'), PATH.len);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 11, grid[0]*grid[1]);

  gl.enable(gl.BLEND); gl.depthMask(false);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);

  gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
  gl.useProgram(P.mote.p);
  gl.uniformMatrix4fv(P.mote.u('uVP'), false, vp);
  gl.uniform1f(P.mote.u('uPx'), px); gl.uniform1f(P.mote.u('uTime'), time);
  gl.uniform2fv(P.mote.u('uWind'), wind);
  gl.uniform3fv(P.mote.u('uMoteC'), PAL.mote);
  gl.uniform3fv(P.mote.u('uBoxMin'), boxMin); gl.uniform3fv(P.mote.u('uBoxSize'), boxSize);
  gl.uniform1f(P.mote.u('uFade'), Math.min(1, PAL.moteN/46));
  if (PAL.moteN > 1) gl.drawArrays(gl.POINTS, 36, Math.round(Math.max(PAL.moteN, 46)));   // fireflies
  gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(true);

  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.msFB); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.scene.fb);
  gl.blitFramebuffer(0, 0, T.w, T.h, 0, 0, T.w, T.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);

  // ---- 3. composite: sharpen, AgX filmic, grade
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, T.w, T.h);
  gl.useProgram(P.comp.p);
  bindTex(P.comp, 'uScene', 0, T.scene.t);
  gl.uniform2f(P.comp.u('uRes'), T.w, T.h);
  gl.uniform1f(P.comp.u('uTime'), real);
  gl.uniform1f(P.comp.u('uIntro'), reduce || still ? 1 : Math.min(1, real/2.8));
  gl.uniform1f(P.comp.u('uExposure'), PAL.exposure*dim); gl.uniform1f(P.comp.u('uSat'), PAL.sat);
  gl.uniform3fv(P.comp.u('uShadowT'), PAL.shadowT); gl.uniform3fv(P.comp.u('uHiT'), PAL.hiT);
  gl.uniform3fv(P.comp.u('uIntroC'), PAL.introC);
  gl.uniform1f(P.comp.u('uVig'), PAL.vig); gl.uniform1f(P.comp.u('uGrain'), PAL.grain);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (query) { gl.endQuery(TQ.TIME_ELAPSED_EXT); queries.push(query); }

  if (!still) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
