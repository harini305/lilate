'use client';
import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { HERO_SLIDES, img } from '@/lib/content';
import { requestBooking } from '@/lib/book';
import LiveBackground, { pulseBackground } from './LiveBackground';

// "Emblem chevron stack": the incoming photo opens through six stacked chevron bands
// drawn from the Lilates emblem. Apex moves and stack direction alternates each change.
const N = 6;
const D = 0.16; // chevron depth (fraction of height)
const SAMPLES = 24;
const APEX = [0.35, 0.5, 0.65, 0.5];
const HOLD = 6;

function bandPath(k, p, ax, descend) {
  if (p <= 0) return '';
  const h = (1 + D) / N;
  const top = -D + k * h;
  const bottom = top + h + (k < N - 1 ? 0.004 : 0);
  const span = Math.max(ax, 1 - ax);
  const c = (x) => D * Math.pow(Math.max(0, 1 - Math.abs(x - ax) / span), 1.15);
  const grow = Math.min(1, p) * (h + 0.006);
  const pts = [];
  for (let i = 0; i <= SAMPLES; i++) { const x = i / SAMPLES; pts.push([x, bottom + c(x)]); }
  for (let i = SAMPLES; i >= 0; i--) { const x = i / SAMPLES; pts.push([x, bottom - grow + c(x)]); }
  const map = ([x, y]) => `${(x * 1.02 - 0.01).toFixed(4)} ${(descend ? 1 - y : y).toFixed(4)}`;
  return 'M' + pts.map(map).join('L') + 'Z';
}

function widthFor() {
  const w = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2);
  return w > 1300 ? 1800 : w > 860 ? 1280 : 828;
}

export default function Hero() {
  const root = useRef(null);

  useGSAP(
    () => {
      const svg = root.current.querySelector('svg');
      const images = [...svg.querySelectorAll('image')];
      const paths = [...svg.querySelectorAll('mask path')];
      const frame = root.current.querySelector('.hero-frame');
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const w = widthFor();
      let current = 0;
      let change = 0;
      let busy = false;
      let visible = true;
      let timer = null;
      const loaded = new Set();

      const ensure = async (i) => {
        const url = img(HERO_SLIDES[i].id, w);
        if (!loaded.has(i)) {
          const pre = new Image();
          pre.src = url;
          try { await pre.decode(); } catch { /* decode can fail on some browsers; href still loads */ }
          images[i].setAttribute('href', url);
          loaded.add(i);
        }
      };

      const kb = reduce ? null : gsap.fromTo(frame, { scale: 1 }, { scale: 1.03, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1, force3D: true });

      const go = async () => {
        if (busy || !visible || document.hidden) return schedule();
        busy = true;
        const next = (current + 1) % HERO_SLIDES.length;
        await ensure(next);
        const incoming = images[next];
        svg.appendChild(incoming); // paint on top

        const done = () => {
          incoming.removeAttribute('mask');
          images.forEach((im) => { if (im !== incoming) im.style.opacity = '0'; });
          paths.forEach((p) => p.setAttribute('d', ''));
          current = next;
          change += 1;
          busy = false;
          schedule();
        };

        if (reduce) {
          incoming.style.opacity = '0';
          gsap.to(incoming, { opacity: 1, duration: 0.6, ease: 'power1.out', onComplete: done });
          return;
        }
        pulseBackground({ section: 'top', cx: 0, cy: 0, kind: 'slide', src: img(HERO_SLIDES[next].id, w) });
        const ax = APEX[change % APEX.length];
        const descend = change % 2 === 1;
        const prog = Array.from({ length: N }, () => ({ p: 0 }));
        const render = () => prog.forEach((o, k) => paths[k].setAttribute('d', bandPath(k, o.p, ax, descend)));
        render();
        incoming.setAttribute('mask', 'url(#heroBands)');
        incoming.style.opacity = '1';
        // Rising: the bottom band (k = N-1) opens first, like the emblem growing upward.
        const order = descend ? prog.map((_, k) => N - 1 - k) : prog.map((_, k) => k);
        const targets = order.slice().reverse().map((k) => prog[k]);
        gsap.to(targets, { p: 1, duration: 0.95, ease: 'power3.inOut', stagger: 0.1, onUpdate: render, onComplete: done });
      };

      const schedule = () => { if (timer) timer.kill(); timer = gsap.delayedCall(HOLD, go); };
      schedule();

      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (kb) visible ? kb.resume() : kb.pause();
      });
      io.observe(root.current);
      // warm the next slide quietly after first paint
      const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1500));
      idle(() => ensure(1));

      return () => { io.disconnect(); if (timer) timer.kill(); };
    },
    { scope: root }
  );

  return (
    <section className="hero" id="top" ref={root} aria-label="Lilates">
      <div className="hero-frame">
        <img
          src={img(HERO_SLIDES[0].id, 1800)}
          srcSet={`${img(HERO_SLIDES[0].id, 828)} 828w, ${img(HERO_SLIDES[0].id, 1280)} 1280w, ${img(HERO_SLIDES[0].id, 1800)} 1800w`}
          sizes="100vw"
          alt={HERO_SLIDES[0].alt}
          fetchPriority="high"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: HERO_SLIDES[0].pos }}
        />
        <svg aria-hidden="true" focusable="false">
          <defs>
            <mask id="heroBands" maskUnits="objectBoundingBox" maskContentUnits="objectBoundingBox" x="0" y="0" width="1" height="1">
              {Array.from({ length: N }, (_, k) => <path key={k} d="" fill="#fff" />)}
            </mask>
          </defs>
          {HERO_SLIDES.map((s) => (
            <image key={s.id} x="0" y="0" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ opacity: 0 }} />
          ))}
        </svg>
      </div>
      <div className="hero-shade" />
      <LiveBackground kind="glass" delay={900} />
      <div className="hero-copy">
        <h1 data-split>Every movement tells a story</h1>
        <p data-intro>Pilates led by certified physiotherapists since 2010, in seven studios across Bali and Central Java.</p>
        <div className="hero-actions" data-intro>
          <a href="#book" className="btn btn-mint" onClick={() => requestBooking({})}>Book a session</a>
          <a href="#studios" className="btn btn-ghost-light">Find your studio</a>
        </div>
      </div>
      <p className="sr-only">Photos of Lilates studios change every few seconds.</p>
    </section>
  );
}
