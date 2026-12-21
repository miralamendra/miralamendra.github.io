/* Fine lines on the graphics card with a depth of field: lines in focus are thin and bright, lines further away are soft, cool and dark. */
export function program(gl, vs, fs) {
  const p = gl.createProgram(), m = {};
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(o); gl.attachShader(p, o); }
  gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p); /* nothing is asked of it here, so the card can build it in its own time */ return { p, u: (n) => (m[n] ??= gl.getUniformLocation(p, n)) };
}
/* `n` ribbons of `seg` steps. Each corner knows its line and its place along it. */
export function strips(gl, prog, n, seg) {
  const D = new Float32Array((seg + 1) * 4 * n), I = new Uint32Array(n * seg * 6); let k = 0, o = 0;
  for (let l = 0; l < n; l++) for (let s = 0; s <= seg; s++) for (let d = 0; d < 2; d++) { D[k++] = l; D[k++] = s * 2 + d; }
  for (let l = 0; l < n; l++) for (let s = 0; s < seg; s++) { const b = (l * (seg + 1) + s) * 2; I.set([b, b + 1, b + 2, b + 1, b + 3, b + 2], o); o += 6; }
  const v = gl.createVertexArray(), q = 0; gl.bindVertexArray(v);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, D, gl.STATIC_DRAW); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
  return () => { gl.bindVertexArray(v); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_INT, 0); };
}
export const line = (soft) => `in float side, wide, al; in vec3 tint; out vec4 o; uniform float px; void main() { float d = abs(side), e = .6 / px, k = smoothstep(wide + e, wide - max(e, (wide - .62) * ${soft}) - e * .4, d); o = vec4(tint, 1) * al * k; }`;
