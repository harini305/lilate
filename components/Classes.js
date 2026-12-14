'use client';
import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { CLASSES, PRICING, img } from '@/lib/content';
import { requestBooking } from '@/lib/book';
import LiveBackground, { pulseBackground } from './LiveBackground';

// Signature: "Stretch the spring". Drag the reformer carriage along the rail; the mint
// springs stretch with it (1, 2 or 3 springs = 1-on-1, Duo, Group) and the stage above updates.
const STOPS = [0, 0.5, 1];
const SPRING_Y = [[56], [47, 65], [42, 56, 70]];
const COILS = 13;
const R = 6.5; // loop radius: big when compressed (tight coils), opening up as the spring stretches
const A = 8; // vertical amplitude

function coil(xa, xb, y) {
  const L = Math.max(4, xb - xa);
  const steps = COILS * 12;
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ph = 2 * Math.PI * COILS * t;
    const env = Math.min(1, t * 8, (1 - t) * 8); // taper both ends into straight hooks
    const x = xa + t * L - R * Math.sin(ph) * env;
    const yy = y + A * Math.cos(ph) * env;
    d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + yy.toFixed(1);
  }
  return d;
}

export default function Classes() {
  const [idx, setIdx] = useState(0);
  const [region, setRegion] = useState('standard');
  const root = useRef(null);
  const geo = useRef({ W: 1000, CW: 120, left: 0 });
  const live = useRef(0);
  const snapTween = useRef(null);
  const { contextSafe } = useGSAP({ scope: root });

  const anchorX = 18;
  // Carriage stops: 1-on-1 keeps a short spring, Group stretches it across the whole rail.
  const stopLeft = (i) => {
    const { W, CW } = geo.current;
    const min = anchorX + Math.max(64, W * 0.12);
    const max = W - CW - 4;
    return min + (max - min) * STOPS[i];
  };
  const nearest = (left) => {
    let best = 0;
    STOPS.forEach((_, i) => { if (Math.abs(stopLeft(i) - left) < Math.abs(stopLeft(best) - left)) best = i; });
    return best;
  };

  const draw = contextSafe((left) => {
    const svg = root.current?.querySelector('.rail svg');
    if (!svg) return;
    geo.current.left = left;
    const near = nearest(left);
    const count = CLASSES[near].springs;
    const springs = svg.querySelectorAll('.spring');
    springs.forEach((p, k) => {
      const on = k < count;
      p.style.opacity = on ? '1' : '0';
      if (on) p.setAttribute('d', coil(anchorX + 8, left - 2, SPRING_Y[count - 1][k]));
    });
    svg.querySelector('.carriage').setAttribute('transform', `translate(${left.toFixed(1)} 0)`);
    svg.querySelectorAll('.stop-dot').forEach((c, i) => c.classList.toggle('on', i === near));
    if (live.current !== near) {
      live.current = near;
      root.current.querySelectorAll('.rail-labels button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === near)));
    }
  });

  const layout = contextSafe(() => {
    const svg = root.current.querySelector('.rail svg');
    const W = svg.getBoundingClientRect().width;
    const CW = Math.max(84, Math.min(140, W * 0.1));
    geo.current.W = W;
    geo.current.CW = CW;
    svg.setAttribute('viewBox', `0 0 ${W} 104`);
    const car = svg.querySelector('.carriage');
    car.querySelector('rect.body').setAttribute('width', CW);
    car.querySelector('rect.ring').setAttribute('width', CW + 8);
    car.querySelector('.mark').setAttribute('transform', `translate(${CW / 2} 58)`);
    svg.querySelector('.track').setAttribute('x2', W);
    svg.querySelectorAll('.stop-dot').forEach((c, i) => c.setAttribute('cx', stopLeft(i) + CW / 2));
    root.current.querySelectorAll('.rail-labels button').forEach((b, i) => { b.style.left = `${stopLeft(i) + CW / 2}px`; });
    draw(stopLeft(live.current));
  });

  const reduce = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const swapStage = contextSafe((i) => {
    if (reduce()) return;
    const layers = root.current.querySelectorAll('.class-photo .layer');
    gsap.set(layers, { zIndex: 0 });
    gsap.fromTo(layers[i], { zIndex: 2, clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'power3.inOut' });
    gsap.fromTo(layers[i].querySelector('img'), { scale: 1.08 }, { scale: 1, duration: 1, ease: 'power3.out' });
    gsap.fromTo(root.current.querySelectorAll('.class-copy > *'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out', stagger: 0.05 });
  });

  const commit = contextSafe((i) => {
    if (i !== idx) {
      setIdx(i);
      requestAnimationFrame(() => {
        swapStage(i);
        if (!reduce()) gsap.fromTo(root.current.querySelectorAll('.ladder li'), { opacity: 0, x: 16 }, { opacity: 1, x: 0, duration: 0.4, ease: 'power2.out', stagger: 0.04 });
      });
    }
  });

  // Tell the live background where the carriage is (client px).
  const tell = (left, kind, k) => {
    const svg = root.current?.querySelector('.rail svg');
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    pulseBackground({ section: 'classes', cx: r.left + left + geo.current.CW / 2, cy: r.top + 57, k, kind });
  };

  const snapTo = contextSafe((i) => {
    const proxy = { left: geo.current.left };
    if (snapTween.current) snapTween.current.kill();
    snapTween.current = gsap.to(proxy, {
      left: stopLeft(i),
      duration: reduce() ? 0 : 0.65,
      ease: 'elastic.out(1, 0.6)',
      onUpdate: () => draw(proxy.left),
      onComplete: () => draw(stopLeft(i)),
    });
    tell(stopLeft(i), 'snap', CLASSES[i].springs);
    commit(i);
  });

  useGSAP(() => {
    layout();
    const ro = new ResizeObserver(() => layout());
    ro.observe(root.current.querySelector('.rail'));

    const svg = root.current.querySelector('.rail svg');
    const car = svg.querySelector('.carriage');
    let drag = null;
    const down = (e) => {
      if (drag) return;
      e.preventDefault();
      if (snapTween.current) snapTween.current.kill();
      car.setPointerCapture(e.pointerId);
      car.classList.add('dragging');
      drag = { id: e.pointerId, x0: e.clientX, l0: geo.current.left };
    };
    const move = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const min = stopLeft(0);
      const max = stopLeft(2);
      let l = drag.l0 + (e.clientX - drag.x0);
      if (l < min) l = min - Math.sqrt(min - l) * 3; // resistance past the ends
      if (l > max) l = max + Math.sqrt(l - max) * 3;
      draw(l);
      tell(l, 'drag', Math.max(0, Math.min(1, (l - min) / (max - min))));
    };
    const up = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null;
      car.classList.remove('dragging');
      snapTo(nearest(geo.current.left));
    };
    const railDown = (e) => {
      if (car.contains(e.target)) return;
      const r = svg.getBoundingClientRect();
      const x = e.clientX - r.left;
      snapTo(nearest(x - geo.current.CW / 2));
    };
    car.addEventListener('pointerdown', down);
    car.addEventListener('pointermove', move);
    car.addEventListener('pointerup', up);
    car.addEventListener('pointercancel', up);
    svg.addEventListener('pointerdown', railDown);
    return () => {
      ro.disconnect();
      car.removeEventListener('pointerdown', down);
      car.removeEventListener('pointermove', move);
      car.removeEventListener('pointerup', up);
      car.removeEventListener('pointercancel', up);
      svg.removeEventListener('pointerdown', railDown);
    };
  }, { scope: root });

  const onKey = (e) => {
    let i = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') i = Math.min(2, idx + 1);
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') i = Math.max(0, idx - 1);
    if (e.key === 'Home') i = 0;
    if (e.key === 'End') i = 2;
    if (i === null) return;
    e.preventDefault();
    snapTo(i);
  };

  const cls = CLASSES[idx];
  const pr = PRICING[region];
  const rows = pr.rows[cls.price[region]];

  return (
    <section className="panel fit ink has-live" id="classes" aria-labelledby="classes-h" ref={root}>
      <LiveBackground kind="mat" />
      <div className="classes">
        <div className="classes-stage">
          <div className="class-photo ph chev" data-reveal-img="rise">
            {CLASSES.map((c, i) => (
              <div className="layer" key={c.id} style={{ zIndex: i === idx ? 2 : 0 }}>
                <img src={img(c.img, 650)} alt={c.alt} width="650" height="750" loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            ))}
          </div>
          <div className="class-info">
            <div className="class-head">
              <h2 id="classes-h" data-split>Choose your format</h2>
              <div className="switch" data-reveal role="group" aria-label="Studio prices">
                {Object.entries(PRICING).map(([k, v]) => (
                  <button key={k} aria-pressed={region === k} onClick={() => setRegion(k)}>{v.label}</button>
                ))}
              </div>
            </div>
            <div className="class-body" data-reveal>
              <div className="class-copy" aria-live="polite">
                <p className="class-name">{cls.name}</p>
                <p className="class-tagline">{cls.tagline}</p>
                <p className="text">{cls.text}</p>
                <div className="class-actions">
                  <a href="#book" className="btn btn-mint" onClick={() => requestBooking({ studio: pr.studio, cls: cls.id })}>
                    Reserve {cls.name}
                  </a>
                  <a href="#book" className="java-note" onClick={() => requestBooking({ studio: 'thamrin', cls: cls.id })}>
                    Java studios: ask the studio for packages
                  </a>
                </div>
              </div>
              <ul className="ladder" aria-label={`${cls.name} prices at ${pr.label}, in Indonesian rupiah`}>
                {rows.map(([s, p]) => (
                  <li key={s}>
                    <span>{s}</span>
                    <span className="price">{p}<small>IDR</small></span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="rail" data-reveal>
          <p className="rail-hint" aria-hidden="true">Drag the carriage to stretch the springs</p>
          <svg>
            <rect className="frame" x="2" y="30" width="16" height="54" rx="4" />
            <line className="track" x1="0" y1="96" x2="1000" y2="96" />
            {STOPS.map((s) => <circle key={s} className="stop-dot" cx={140 + s * 700} cy="96" r="4" />)}
            {[0, 1, 2].map((k) => <path key={k} className="spring" d="" />)}
            <g
              className="carriage"
              tabIndex={0}
              role="slider"
              aria-label="Class format"
              aria-valuemin={0}
              aria-valuemax={2}
              aria-valuenow={idx}
              aria-valuetext={cls.name}
              onKeyDown={onKey}
            >
              <rect className="ring" x="-4" y="26" width="128" height="62" rx="12" />
              <rect className="body" x="0" y="30" width="120" height="54" rx="9" />
              <g className="mark" transform="translate(60 54)" fill="none" stroke="#1f1f24" strokeWidth="1.6" strokeLinecap="round">
                <path d="M-14 -7 Q0 -1 14 -7" />
                <path d="M-11 -1 Q0 5 11 -1" />
                <path d="M-8 5 Q0 11 8 5" />
              </g>
            </g>
          </svg>
          <div className="rail-labels">
            {CLASSES.map((c, i) => (
              <button key={c.id} style={{ left: `${14 + STOPS[i] * 72}%` }} aria-pressed={i === idx} onClick={() => snapTo(i)}>
                {c.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
