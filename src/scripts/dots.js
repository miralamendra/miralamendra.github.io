/* Sri Lanka's forest, one decade at a time, in the study's own colours. The picture holds ten decades as bits, and the land
   with its tanks cut out. A place turns red as its forest goes, and blue as it returns,
   as a soft front passes from north to south. */
import { context, program, fit, whileVisible } from './gl.js';

export async function forest(canvas) {
  const map = await createImageBitmap(await (await fetch('/data/forest.webp')).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const gl = context(canvas, { premultipliedAlpha: true }); if (!gl) return null;
  const { p, u } = program(gl, `void main(){ vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.; gl_Position=vec4(c,0.,1.); }`, `
  uniform highp sampler2D uMap; uniform vec2 uRes; uniform float uY; out vec4 o;
  float bit(int b,int i){ return float((b>>i)&1); }
  float hash(vec2 c){ return fract(sin(dot(c,vec2(127.1,311.7)))*43758.5453); }
  vec4 at(vec2 q){
    vec2 size=vec2(textureSize(uMap,0)); ivec2 c=ivec2(clamp(q,vec2(0.),vec2(.9999))*size); vec3 t=texelFetch(uMap,c,0).rgb;
    int b=int(t.r*255.+.5)+(int(t.g*255./60.+.5)<<8), i=int(floor(uY)), j=min(i+1,9); float f=clamp((fract(uY)*1.4-(float(c.y)+.5)/size.y-hash(floor(vec2(c)/5.))*.05+.05)/.4,0.,1.);
    float x=bit(b,i), y=bit(b,j), d=y-x; vec3 land=vec3(.286,.286,.294), wood=vec3(0.,1.,.53), from=mix(land,wood,x), to=mix(land,wood,y), mark=d<0.?vec3(1.,.294,.078):vec3(.23,.3,1.);
    return vec4(abs(d)<.5?to:f<.35?mix(from,mark,f/.35):mix(mark,to,smoothstep(.55,1.,f)),1.)*t.b;
  }
  void main(){ vec4 s=vec4(0.); for(int k=0;k<4;k++) s+=at(vec2(gl_FragCoord.x+float(k&1)*.5-.25,uRes.y-gl_FragCoord.y+float(k>>1)*.5-.25)/uRes); o=s*.25; }`);
  gl.bindVertexArray(gl.createVertexArray()); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, map); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  const st = { year: 0 }; let key = '';
  whileVisible(canvas, () => {
    const f = fit(canvas, 2), k = [f.w, f.h, f.d, st.year].join(); if (k === key) return; key = k;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(p); gl.uniform2f(u('uRes'), canvas.width, canvas.height); gl.uniform1f(u('uY'), Math.min(9, st.year)); gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
  return st;
}
