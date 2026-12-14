// Hero · "Glass Pilates balls": three glass balls float at different depths over the studio photo.
// Each one refracts the photo behind it (inverted and magnified, with a little colour fringing),
// has a fresnel rim, a specular highlight and a soft drop shadow.
// Pointer = the light moves (highlights slide), the balls shift by depth and ease away from it;
// tap = the ball bounces with a springy squash; every hero photo change = the view inside changes.
import { getGL, program, buffer, loseContext } from './gl';

const VS = `
attribute vec2 v;
void main() { gl_Position = vec4(v, 0.0, 1.0); }`;

const FS = `
precision mediump float;
uniform vec2 res;           // css px
uniform float dpr;
uniform sampler2D t0;
uniform sampler2D t1;
uniform float mixv;         // crossfade old -> new photo
uniform vec4 cov;           // cover mapping: scale x, scale y, offset x, offset y (uv = p * s + o)
uniform vec4 b[3];          // centre x, y (css px), radius, squash
uniform vec2 light;         // highlight position in ball space
uniform float shade;        // matches the hero shade so the glass doesn't glow

vec3 photo(vec2 p) {
  vec2 uv = clamp(p * cov.xy + cov.zw, 0.0, 1.0);
  return mix(texture2D(t0, uv).rgb, texture2D(t1, uv).rgb, mixv);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, res.y * dpr - gl_FragCoord.y) / dpr;
  vec4 outc = vec4(0.0);
  for (int i = 0; i < 3; i++) {
    vec4 B = b[i];
    float r = B.z;
    vec2 sq = vec2(1.0 - B.w * 0.5, 1.0 + B.w);
    vec2 q = (p - B.xy) / (r * sq);
    float l = length(q);
    // soft drop shadow, down and to the right
    vec2 sd = (p - B.xy - vec2(0.1, 0.22) * r) / (r * vec2(1.0, 0.92));
    float sh = (1.0 - smoothstep(0.55, 1.15, length(sd))) * 0.24 * (1.0 - outc.a);
    outc = vec4(outc.rgb * (1.0 - sh), outc.a + sh);
    if (l >= 1.0) continue;
    float z = sqrt(1.0 - l * l);
    // a solid glass ball shows the scene behind it upside down and magnified
    float k = 0.62 + 0.25 * (1.0 - z);
    vec2 base = B.xy - q * r * k;
    vec2 ca = q * r * 0.035 * (1.0 - z);
    vec3 col = vec3(photo(base + ca).r, photo(base).g, photo(base - ca).b);
    col *= shade * (0.72 + 0.28 * z);                   // thicker glass at the rim reads darker
    float fres = pow(1.0 - z, 3.0);
    col = mix(col, vec3(0.62, 0.91, 0.84), fres * 0.55); // mint rim, like the brand accent
    vec2 h = q - light;
    col += vec3(1.0) * exp(-dot(h, h) / 0.012) * 0.9;     // key highlight
    col += vec3(0.95, 0.92, 0.87) * exp(-dot(q + light * 0.9, q + light * 0.9) / 0.05) * 0.12; // bounce
    float aa = 1.6 / (r * min(sq.x, sq.y));
    float a = 1.0 - smoothstep(1.0 - aa, 1.0, l);
    outc = vec4(mix(outc.rgb, col, a), max(outc.a, a));
  }
  gl_FragColor = outc;
}`;

function texture(gl) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([31, 31, 36, 255]));
  return t;
}

// Balls: position (0..1), radius (fraction of the short side), parallax depth.
const DESK = [
  { x: 0.855, y: 0.72, r: 0.13, d: 1.0 },
  { x: 0.74, y: 0.17, r: 0.045, d: 0.35 },
  { x: 0.585, y: 0.86, r: 0.058, d: 0.6 },
];
const PHONE = [
  { x: 0.86, y: 0.4, r: 0.1, d: 1.0 },
  { x: 0.13, y: 0.15, r: 0.055, d: 0.35 },
  { x: 0.6, y: 0.47, r: 0.04, d: 0.6 },
];

export function create(canvas, { mobile }) {
  const gl = getGL(canvas);
  if (!gl) throw new Error('no webgl');
  const { p, u } = program(gl, VS, FS);
  const quad = buffer(gl, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  const lv = gl.getAttribLocation(p, 'v');
  const tex = [texture(gl), texture(gl)];
  const frame = canvas.parentElement.querySelector('.hero-frame');
  let W = 1, H = 1, D = 1, lastT = 0, mixv = 0, fading = false, aspect = 1.6, dead = false;
  const balls = [0, 1, 2].map(() => ({ ox: 0, oy: 0, vx: 0, vy: 0, s: 0, sv: 0 }));
  gl.useProgram(p);
  gl.uniform1i(u.t0, 0);
  gl.uniform1i(u.t1, 1);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  const load = (src, slot) => {
    const im = new Image();
    im.decoding = 'async';
    im.src = src;
    return im.decode().then(() => {
      if (dead) return;
      gl.activeTexture(gl.TEXTURE0 + slot);
      gl.bindTexture(gl.TEXTURE_2D, tex[slot]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      aspect = im.naturalWidth / im.naturalHeight;
    });
  };
  const first = frame?.querySelector('img');
  if (first) load(first.currentSrc || first.src, 0).catch(() => {});

  const layout = () => (W < 700 ? PHONE : DESK);
  const centre = (i, inp, t) => {
    const L = layout()[i];
    const B = balls[i];
    const short = Math.min(W, H);
    return [
      L.x * W - inp.lx * 34 * L.d + B.ox,
      L.y * H - inp.ly * 22 * L.d + B.oy + Math.sin(t * 0.55 + i * 2.1) * 7 * L.d,
      L.r * short * (W < 700 ? 2.2 : 1.6),
    ];
  };
  let lastInp = { lx: 0, ly: 0 }, now = 0;

  return {
    maxDpr: mobile ? 1.25 : 1.5,
    resize(w, h, dpr) {
      W = w; H = h; D = dpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    frame(t, inp) {
      const dt = lastT ? Math.min(0.05, t - lastT) : 0.016;
      lastT = t; now = t; lastInp = inp;
      if (fading) {
        mixv = Math.min(1, mixv + dt / 1.1);
        if (mixv >= 1) {
          // promote the new photo to slot 0
          [tex[0], tex[1]] = [tex[1], tex[0]];
          mixv = 0; fading = false;
        }
      }
      // cover fit + the hero's slow Ken-Burns zoom
      const kb = frame ? (new DOMMatrixReadOnly(getComputedStyle(frame).transform).a || 1) : 1;
      const sa = W / H;
      let sx, sy;
      if (sa > aspect) { sx = 1 / W; sy = aspect / W; } else { sx = 1 / (H * aspect); sy = 1 / H; }
      sx /= kb; sy /= kb;
      gl.uniform4f(u.cov, sx, sy, 0.5 - (W / 2) * sx, 0.5 - (H / 2) * sy);

      const data = new Float32Array(12);
      const mx = inp.x * W, my = inp.y * H;
      balls.forEach((B, i) => {
        // ease away from a nearby pointer, spring back home
        const [cx, cy, r] = centre(i, inp, t);
        let fx = -B.ox * 16, fy = -B.oy * 16;
        if (inp.on > 0.05) {
          const dx = cx - mx, dy = cy - my, d = Math.hypot(dx, dy) || 1;
          const reach = r * 1.8;
          if (d < reach) { const k = (1 - d / reach) * 900 * inp.on; fx += (dx / d) * k; fy += (dy / d) * k; }
        }
        B.vx = (B.vx + fx * dt) * Math.exp(-dt * 5);
        B.vy = (B.vy + fy * dt) * Math.exp(-dt * 5);
        B.ox += B.vx * dt; B.oy += B.vy * dt;
        // squash spring
        B.sv += (-180 * B.s - 7 * B.sv) * dt;
        B.s += B.sv * dt;
        data.set([cx, cy, r, Math.max(-0.25, Math.min(0.25, B.s))], i * 4);
      });

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.res, W, H);
      gl.uniform1f(u.dpr, D);
      gl.uniform1f(u.mixv, mixv);
      gl.uniform4fv(u.b, data);
      gl.uniform2f(u.light, -0.38 + inp.lx * 0.22, -0.42 + inp.ly * 0.18);
      gl.uniform1f(u.shade, 0.86);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[0]);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[1]);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.enableVertexAttribArray(lv);
      gl.vertexAttribPointer(lv, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    tap(x, y) {
      const px = x * W, py = y * H;
      let best = -1, bd = Infinity;
      balls.forEach((B, i) => {
        const [cx, cy, r] = centre(i, lastInp, now);
        const d = Math.hypot(px - cx, py - cy) / r;
        if (d < bd) { bd = d; best = i; }
      });
      if (best >= 0) {
        const B = balls[best];
        B.sv -= bd < 1.2 ? 4.5 : 2.2; // squash, then spring back with an overshoot
        B.vy -= bd < 1.2 ? 260 : 120;
      }
    },
    note(x, y, k, kind, detail) {
      if (kind !== 'slide' || !detail?.src || fading) return;
      load(detail.src, 1).then(() => { mixv = 0; fading = true; }).catch(() => {});
    },
    destroy() {
      dead = true;
      gl.deleteBuffer(quad);
      tex.forEach((t) => gl.deleteTexture(t));
      gl.deleteProgram(p);
      loseContext(gl);
    },
  };
}
