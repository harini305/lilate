'use client';

import { useEffect, useRef, useState } from 'react';

// Live backgrounds. Each effect module loads only when its section comes near the screen,
// renders only while visible (and the tab is shown), never under reduced motion, and removes itself
// if WebGL / Canvas is unavailable, leaving the section's plain colour.
const LOADERS = {
  glass: () => import('@/lib/bg/glassBalls'),
  mat: () => import('@/lib/bg/tensionMat'),
  palms: () => import('@/lib/bg/windowPalms'),
};

// Taps on real controls belong to the controls, not the background.
const CONTROLS = 'a, button, input, select, textarea, label, iframe, video, [role="slider"], .rail, .ph, .flip, .deck';

// Other components talk to a background with: window.dispatchEvent(new CustomEvent('lilates:bg',
// { detail: { section, cx, cy, k, kind } })), where cx/cy are client px.
export function pulseBackground(detail) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('lilates:bg', { detail }));
}

export default function LiveBackground({ kind, delay = 0 }) {
  const ref = useRef(null);
  const [off, setOff] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setOff(true); return; }
    const host = canvas.closest('section');
    const mobile = window.matchMedia('(max-width: 699px), (pointer: coarse)').matches;
    let fx = null;
    let raf = 0;
    let visible = false;
    let dead = false;
    let quality = 1;
    const t0 = performance.now();
    // Pointer state in 0..1 of the canvas box. lx/ly is the smoothed lean used for parallax.
    const inp = { x: 0.5, y: 0.5, on: 0, speed: 0, vx: 0, vy: 0, lx: 0, ly: 0 };
    const target = { x: 0.5, y: 0.5, on: 0, px: 0, py: 0, pt: 0, speed: 0 };
    const slow = { n: 0, sum: 0, strikes: 0, skip: 60 };

    const size = () => {
      if (!fx) return;
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, fx.maxDpr ?? 1.5) * quality;
      fx.resize(Math.max(1, r.width), Math.max(1, r.height), dpr);
    };

    let lastT = 0;
    const loop = (now) => {
      raf = 0;
      if (!fx || !visible || document.hidden) return;
      const t = (now - t0) / 1000;
      const dt = lastT ? Math.min(0.1, t - lastT) : 0.016;
      lastT = t;
      const k = 1 - Math.exp(-dt * 9);
      inp.x += (target.x - inp.x) * k;
      inp.y += (target.y - inp.y) * k;
      inp.on += (target.on - inp.on) * (1 - Math.exp(-dt * 5));
      target.speed *= Math.exp(-dt * 3);
      inp.speed += (Math.min(1, target.speed) - inp.speed) * k;
      // The lean follows the pointer; without one it breathes slowly so depth still reads on touch screens.
      const lxT = target.on ? (target.x - 0.5) * 2 : Math.sin(t * 0.21) * 0.35;
      const lyT = target.on ? (target.y - 0.5) * 2 : Math.cos(t * 0.17) * 0.25;
      inp.lx += (lxT - inp.lx) * (1 - Math.exp(-dt * 2.2));
      inp.ly += (lyT - inp.ly) * (1 - Math.exp(-dt * 2.2));
      fx.frame(t, inp);
      // Adaptive quality: if frames keep running long (two 90-frame windows in a row), render at a
      // lower resolution. Start-up frames and one-off stalls (image decode, a tab switch) don't count.
      if (quality === 1) {
        if (slow.skip > 0) slow.skip--;
        else {
          slow.n++; slow.sum += Math.min(dt, 0.05);
          if (slow.n === 90) {
            slow.strikes = slow.sum / slow.n > 0.026 ? slow.strikes + 1 : 0;
            if (slow.strikes >= 2) { quality = 0.66; size(); }
            slow.n = 0; slow.sum = 0;
          }
        }
      }
      raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf && fx && visible && !document.hidden) { lastT = 0; slow.skip = Math.max(slow.skip, 20); raf = requestAnimationFrame(loop); } };

    const rel = (e) => {
      const r = canvas.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, r];
    };
    const onMove = (e) => {
      const [x, y, r] = rel(e);
      const now = performance.now();
      const dts = Math.max(8, now - target.pt) / 1000;
      const vx = (e.clientX - target.px) / dts, vy = (e.clientY - target.py) / dts;
      if (target.pt && now - target.pt < 120) {
        inp.vx = vx; inp.vy = vy;
        target.speed = Math.min(1.5, target.speed + Math.hypot(vx, vy) / Math.max(r.width, 600) * 0.12);
      }
      target.px = e.clientX; target.py = e.clientY; target.pt = now;
      target.x = x; target.y = y; target.on = 1;
    };
    const onLeave = () => { target.on = 0; inp.vx = 0; inp.vy = 0; };
    const onDown = (e) => {
      onMove(e);
      if (e.target.closest?.(CONTROLS)) return;
      const [x, y] = rel(e);
      fx?.tap?.(x, y);
    };
    const onUp = (e) => { if (e.pointerType !== 'mouse') onLeave(); };
    const onPulse = (e) => {
      const d = e.detail || {};
      if (!fx?.note || !visible || d.section !== host.id) return;
      const r = canvas.getBoundingClientRect();
      fx.note((d.cx - r.left) / r.width, (d.cy - r.top) / r.height, d.k ?? 1, d.kind, d);
    };

    const start = async () => {
      try {
        const mod = await LOADERS[kind]();
        if (dead) return;
        fx = mod.create(canvas, { mobile });
      } catch {
        setOff(true);
        return;
      }
      size();
      kick();
    };

    let started = false;
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible && !started) {
        started = true;
        const go = () => (window.requestIdleCallback ? requestIdleCallback(start, { timeout: 800 }) : setTimeout(start, 60));
        // The hero waits for the page to finish loading so the effect never competes with the first paint.
        if (delay) {
          const later = () => setTimeout(go, delay);
          document.readyState === 'complete' ? later() : window.addEventListener('load', later, { once: true });
        } else go();
      }
      kick();
    }, { rootMargin: '200px 0px' });
    io.observe(host);
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    const onVis = () => kick();
    document.addEventListener('visibilitychange', onVis);
    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerdown', onDown, { passive: true });
    host.addEventListener('pointerup', onUp, { passive: true });
    host.addEventListener('pointerleave', onLeave, { passive: true });
    host.addEventListener('pointercancel', onLeave, { passive: true });
    window.addEventListener('lilates:bg', onPulse);
    const onLost = (e) => { e.preventDefault(); setOff(true); };
    canvas.addEventListener('webglcontextlost', onLost);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerdown', onDown);
      host.removeEventListener('pointerup', onUp);
      host.removeEventListener('pointerleave', onLeave);
      host.removeEventListener('pointercancel', onLeave);
      window.removeEventListener('lilates:bg', onPulse);
      canvas.removeEventListener('webglcontextlost', onLost);
      fx?.destroy();
    };
  }, [kind, delay]);

  if (off) return null;
  return <canvas ref={ref} className={`bg-live bg-${kind}`} aria-hidden="true" />;
}
