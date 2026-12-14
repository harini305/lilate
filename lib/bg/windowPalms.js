// Studios · "Window palms": soft palm-frond shadows falling across the linen, the way the
// afternoon light falls into the Kerobokan Joglo. Three depth layers (blurred far, crisp near).
// Pointer = the sun moves (layers shift by depth) and a breeze pushes the fronds it passes;
// tap or picking a studio = a gust from that spot.
const LAYERS = [
  { blur: 10, alpha: 0.075, par: 12, scale: 0.85 },
  { blur: 5, alpha: 0.1, par: 26, scale: 1.0 },
  { blur: 1.6, alpha: 0.13, par: 46, scale: 1.25 },
];
const SHADE = '#4a3424';

// One frond drawn base-left, pointing right, into a square sprite.
function drawFrond(ctx, S, droop) {
  const bx = S * 0.03, by = S * 0.5;
  const ex = S * 0.97, ey = S * (0.5 + droop);
  const cx = S * 0.5, cy = S * (0.5 - droop * 0.9);
  const at = (t) => {
    const it = 1 - t;
    return [it * it * bx + 2 * it * t * cx + t * t * ex, it * it * by + 2 * it * t * cy + t * t * ey];
  };
  ctx.strokeStyle = SHADE;
  ctx.fillStyle = SHADE;
  ctx.lineCap = 'round';
  ctx.lineWidth = S * 0.01;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) { const [x, y] = at(i / 40); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.stroke();
  const n = 30;
  for (let i = 0; i < n; i++) {
    const t = 0.07 + (0.92 * i) / n;
    const [x, y] = at(t);
    const [x2, y2] = at(Math.min(1, t + 0.01));
    const ang = Math.atan2(y2 - y, x2 - x);
    const len = S * 0.27 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.05)), 0.6) * (1 - 0.35 * t);
    for (const side of [-1, 1]) {
      const a = ang + side * (0.62 + 0.25 * t) + (side > 0 ? 0.12 : 0); // lower leaflets hang more
      const w = S * 0.011 * (1 - 0.4 * t);
      const tx = x + Math.cos(a) * len, ty = y + Math.sin(a) * len;
      const nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
      const mx = x + Math.cos(a) * len * 0.45 + Math.sin(a) * side * len * 0.06;
      const my = y + Math.sin(a) * len * 0.45 - Math.cos(a) * side * len * 0.06;
      ctx.beginPath();
      ctx.moveTo(x + nx, y + ny);
      ctx.quadraticCurveTo(mx + nx * 1.6, my + ny * 1.6, tx, ty);
      ctx.quadraticCurveTo(mx - nx * 1.6, my - ny * 1.6, x - nx, y - ny);
      ctx.fill();
    }
  }
}

function sprite(S, droop, blur) {
  const sharp = document.createElement('canvas');
  sharp.width = sharp.height = S;
  drawFrond(sharp.getContext('2d'), S, droop);
  const out = document.createElement('canvas');
  out.width = out.height = S;
  const o = out.getContext('2d');
  if ('filter' in o) o.filter = `blur(${blur}px)`;
  o.drawImage(sharp, 0, 0);
  return out;
}

// Crowns just outside the window: top-left, bottom-left, top-right. Angles in radians.
const CROWNS = [
  { x: -0.04, y: -0.06, from: 0.25, to: 1.35 },
  { x: -0.05, y: 1.08, from: -1.3, to: -0.2 },
  { x: 1.04, y: -0.08, from: 1.75, to: 2.9 },
];

export function create(canvas, { mobile }) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no canvas');
  let W = 1, H = 1, D = 1, lastT = 0;
  let sprites = [];
  let fronds = [];

  const seed = () => {
    fronds = [];
    const per = mobile ? 3 : 5;
    CROWNS.forEach((c, ci) => {
      for (let i = 0; i < per; i++) {
        const layer = (i + ci) % 3;
        fronds.push({
          c,
          layer,
          variant: (i + ci) % 2,
          rest: c.from + ((c.to - c.from) * (i + 0.5)) / per + (Math.random() - 0.5) * 0.15,
          len: (0.55 + Math.random() * 0.2) * LAYERS[layer].scale,
          ph: Math.random() * 6.28,
          th: 0,
          w: 0,
        });
      }
    });
    fronds.sort((a, b) => a.layer - b.layer);
  };

  const build = () => {
    const S = Math.round(Math.min(mobile ? 380 : 760, Math.max(W, H) * 0.62 * D));
    sprites = LAYERS.map((L) => [sprite(S, 0.1, L.blur * D), sprite(S, 0.16, L.blur * D)]);
  };

  const len = (f) => f.len * Math.min(Math.max(W, H) * 0.62, 900);
  const mid = (f, ox, oy) => {
    const a = f.rest + f.th;
    const L = len(f) * 0.55;
    return [f.c.x * W + ox + Math.cos(a) * L, f.c.y * H + oy + Math.sin(a) * L];
  };
  const gust = (px, py, power) => {
    for (const f of fronds) {
      const [mx, my] = mid(f, 0, 0);
      const dx = mx - px, dy = my - py;
      const d = Math.hypot(dx, dy);
      const a = f.rest + f.th;
      const side = Math.sign(Math.cos(a) * dy - Math.sin(a) * dx) || 1;
      f.w += side * power * (0.35 + 0.65 * Math.exp(-d / (Math.max(W, H) * 0.45)));
    }
  };

  return {
    maxDpr: 1, // soft shadows gain nothing from a denser backing store
    resize(w, h, dpr) {
      const first = !fronds.length;
      W = w; H = h; D = dpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      if (first) seed();
    },
    frame(t, inp) {
      const dt = lastT ? Math.min(0.05, t - lastT) : 0.016;
      lastT = t;
      ctx.clearRect(0, 0, W, H);
      // A soft patch of sun that drifts with the lean.
      if (!mobile) {
      const sx = W * (0.32 + inp.lx * 0.12), sy = H * (0.42 + inp.ly * 0.1);
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, Math.max(W, H) * 0.55);
      g.addColorStop(0, 'rgba(255, 251, 242, 0.55)');
      g.addColorStop(1, 'rgba(255, 251, 242, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      }

      const mx = inp.x * W, my = inp.y * H;
      for (const f of fronds) {
        const L = LAYERS[f.layer];
        const target = 0.035 * Math.sin(t * 0.7 + f.ph) + 0.018 * Math.sin(t * 1.8 + f.ph * 1.3);
        let acc = 14 * (target - f.th) - 2.6 * f.w;
        if (inp.on > 0.05) {
          const ox = -inp.lx * L.par, oy = -inp.ly * L.par * 0.6;
          const [cx, cy] = mid(f, ox, oy);
          const d = Math.hypot(mx - cx, my - cy);
          const prox = Math.exp(-(d * d) / Math.pow(len(f) * 0.5, 2));
          const a = f.rest + f.th;
          const perp = -Math.sin(a) * inp.vx + Math.cos(a) * inp.vy;
          acc += Math.max(-1500, Math.min(1500, perp)) * 0.006 * prox * inp.on;
        }
        f.w += acc * dt;
        f.th += f.w * dt;
        f.th = Math.max(-0.45, Math.min(0.45, f.th));

        const spr = sprites[f.layer][f.variant];
        const size = len(f);
        const ox = -inp.lx * L.par, oy = -inp.ly * L.par * 0.6;
        ctx.save();
        ctx.globalAlpha = L.alpha;
        ctx.translate(f.c.x * W + ox, f.c.y * H + oy);
        ctx.rotate(f.rest + f.th);
        // The frond turns a little about its own spine as it sways (3D).
        ctx.scale(1 + inp.lx * 0.03 * f.layer, 0.8 + 0.2 * Math.cos(f.th * 5 + f.ph));
        ctx.drawImage(spr, -size * 0.03, -size * 0.5, size, size);
        ctx.restore();
      }
    },
    tap(x, y) {
      gust(x * W, y * H, 1.1);
    },
    note(x, y) {
      gust(x * W, y * H, 0.8);
    },
    destroy() {
      sprites = [];
      fronds = [];
    },
  };
}
