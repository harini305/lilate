// Classes · "Tension mat": a sprung floor mesh receding to a horizon under the reformer rail.
// Pointer = the mat dents under the finger; tap = a drop ripple.
// Signature link: dragging the carriage lifts a tension ridge that rides with it, and each
// snap sends a ripple whose strength follows the number of springs (1, 2 or 3).
import { getGL, program, buffer, loseContext, impulses } from './gl';

const F = 1.5;    // focal length
const HZ = 0.44;  // horizon height in NDC

const VS = `
attribute vec2 g;            // world x, z
uniform float asp;
uniform float t;
uniform vec2 mp;             // pointer on the mat (x, z)
uniform float mOn;
uniform vec3 rid;            // ridge x, z, strength
uniform float camX;
uniform float hz;
uniform vec4 imp[6];         // x, z, start, strength
varying float vA;
varying float vG;
void main() {
  float x = g.x, z = g.y;
  float y = 0.05 * sin(x * 0.9 + t * 0.5) * sin(z * 0.7 - t * 0.35);
  vec2 dm = vec2(x, z) - mp;
  float dent = exp(-dot(dm, dm) / 0.9) * mOn;
  y -= 0.42 * dent;
  float ridge = rid.z * exp(-pow(x - rid.x, 2.0) / 0.3) * exp(-pow(z - rid.y, 2.0) / 5.0);
  y += 0.34 * ridge;
  float glow = dent * 0.8 + ridge;
  for (int i = 0; i < 6; i++) {
    vec4 I = imp[i];
    float age = t - I.z;
    if (age < 0.0 || age > 4.0) continue;
    float d = length(vec2(x, z) - I.xy);
    float env = exp(-pow((d - age * 2.6) / 0.7, 2.0)) * exp(-age * 0.85) * I.w;
    y += 0.2 * env * sin(d * 3.0 - age * 9.0);
    glow += env * 0.9;
  }
  float X = (x - camX) * ${F.toFixed(2)} / z / asp;
  float Y = hz + (y - 1.0) * ${F.toFixed(2)} / z;
  float far = smoothstep(12.0, 4.5, z);
  // keep the class copy and price ladder calm
  float shield = smoothstep(-0.3, -0.12, X) * smoothstep(-0.5, -0.32, Y);
  vA = far * (0.085 + 0.05 * smoothstep(4.0, 1.2, z)) * (1.0 - 0.6 * shield);
  vG = clamp(glow, 0.0, 1.5);
  gl_Position = vec4(X, Y, 0.0, 1.0);
}`;

const FS = `
precision mediump float;
varying float vA;
varying float vG;
void main() {
  float a = min(vA * (1.0 + vG * 4.0), 0.5);
  vec3 col = mix(vec3(0.62, 0.91, 0.84), vec3(0.85, 1.0, 0.95), clamp(vG, 0.0, 1.0));
  gl_FragColor = vec4(col * a, a);
}`;

function mesh() {
  const v = [];
  const ZN = 1.0, ZF = 12;
  const zAt = (k) => ZN * Math.pow(ZF / ZN, k);
  // lines running into the distance
  for (let x = -12; x <= 12.001; x += 0.45) {
    const S = 56;
    for (let i = 0; i < S; i++) v.push(x, zAt(i / S), x, zAt((i + 1) / S));
  }
  // cross lines at even screen steps
  for (let i = 0; i <= 22; i++) {
    const z = ZN * Math.pow(1.12, i);
    if (z > ZF) break;
    const half = Math.min(12, z * 2.4);
    const S = 64;
    for (let k = 0; k < S; k++) v.push(-half + (2 * half * k) / S, z, -half + (2 * half * (k + 1)) / S, z);
  }
  return new Float32Array(v);
}

export function create(canvas, { mobile }) {
  const gl = getGL(canvas);
  if (!gl) throw new Error('no webgl');
  const { p, u } = program(gl, VS, FS);
  const data = mesh();
  const COUNT = data.length / 2;
  const buf = buffer(gl, data);
  const lg = gl.getAttribLocation(p, 'g');
  const imp = impulses(6);
  let W = 1, H = 1, now = 0, lastT = 0, camX = 0;
  const ridge = { x: 0, z: 2, s: 0, target: 0 };
  gl.useProgram(p);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(0, 0, 0, 0);

  // canvas 0..1 -> point on the mat (null above the horizon)
  const toMat = (x, y) => {
    const asp = W / H;
    const sy = 1 - 2 * y - HZ;
    if (sy > -0.03) return null;
    const z = -F / sy;
    return [((2 * x - 1) * asp * z) / F + camX, z];
  };

  return {
    maxDpr: mobile ? 1.25 : 1.5,
    resize(w, h, dpr) {
      W = w; H = h;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    frame(t, inp) {
      const dt = lastT ? Math.min(0.1, t - lastT) : 0.016;
      lastT = t; now = t;
      camX = inp.lx * 0.5;
      ridge.target *= Math.exp(-dt * 2.2);
      ridge.s += (ridge.target - ridge.s) * (1 - Math.exp(-dt * 10));
      const mp = toMat(inp.x, inp.y) || [0, 40];
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(u.asp, W / H);
      gl.uniform1f(u.t, t);
      gl.uniform2f(u.mp, mp[0], mp[1]);
      gl.uniform1f(u.mOn, inp.on);
      gl.uniform3f(u.rid, ridge.x, ridge.z, ridge.s);
      gl.uniform1f(u.camX, camX);
      gl.uniform1f(u.hz, HZ + inp.ly * 0.04);
      gl.uniform4fv(u.imp, imp.data);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(lg);
      gl.vertexAttribPointer(lg, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, COUNT);
    },
    tap(x, y) {
      const m = toMat(x, y);
      if (m) imp.push(m[0], m[1], now, 1);
    },
    // From the signature: kind 'drag' (k = stretch 0..1) or 'snap' (k = springs 1..3).
    note(x, y, k, kind) {
      const m = toMat(x, Math.max(y, 0.62));
      if (!m) return;
      if (kind === 'drag') {
        ridge.x = m[0]; ridge.z = m[1] + 0.6;
        ridge.target = Math.max(ridge.target, 0.45 + 0.55 * k);
      } else {
        imp.push(m[0], m[1] + 0.4, now, 0.55 + 0.3 * k);
      }
    },
    destroy() {
      gl.deleteBuffer(buf);
      gl.deleteProgram(p);
      loseContext(gl);
    },
  };
}
