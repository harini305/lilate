'use client';
import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { STUDIOS, img } from '@/lib/content';
import { requestBooking } from '@/lib/book';
import LiveBackground, { pulseBackground } from './LiveBackground';

const GROUPS = ['Central Java', 'Bali'];

export default function Studios() {
  const [sel, setSel] = useState(4); // Kerobokan, the Joglo house
  const [showMap, setShowMap] = useState(false);
  const [inView, setInView] = useState(false);
  const root = useRef(null);
  const prev = useRef(4);
  const hoverTimer = useRef(null);
  const { contextSafe } = useGSAP({ scope: root });

  const order = GROUPS.flatMap((g) => STUDIOS.map((s, i) => ({ s, i })).filter(({ s }) => s.island === g));

  const placeLine = contextSafe((from, to, animate) => {
    const rows = root.current.querySelectorAll('.route-row');
    const route = root.current.querySelector('.route');
    const pos = (i) => {
      const r = rows[order.findIndex((o) => o.i === i)];
      return r.offsetTop + r.offsetHeight / 2;
    };
    const first = pos(order[0].i);
    const last = pos(order[order.length - 1].i);
    gsap.set(route.querySelector('.route-line'), { top: first, height: last - first });
    const a = pos(from);
    const b = pos(to);
    const draw = route.querySelector('.route-draw');
    const top = Math.min(a, b);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.killTweensOf(draw);
    gsap.set(draw, { top, height: Math.max(2, Math.abs(b - a)), transformOrigin: b >= a ? 'top' : 'bottom', opacity: 1 });
    if (!animate || reduce || a === b) { gsap.set(draw, { opacity: 0 }); return; }
    gsap.fromTo(draw, { scaleY: 0 }, { scaleY: 1, duration: 0.55, ease: 'power3.inOut' });
    gsap.to(draw, { opacity: 0, duration: 0.35, delay: 0.6 });
  });

  useGSAP(() => {
    placeLine(4, 4, false);
    const ro = new ResizeObserver(() => placeLine(prev.current, prev.current, false));
    ro.observe(root.current);
    return () => ro.disconnect();
  }, { scope: root });

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);

  // Play the selected studio's loop only while the section is on screen.
  useEffect(() => {
    const v = root.current.querySelector('video');
    if (!v) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (inView && !showMap && !reduce) v.play().catch(() => {});
    else v.pause();
  }, [inView, sel, showMap]);

  const select = contextSafe((i) => {
    if (i === prev.current) return;
    const down = order.findIndex((o) => o.i === i) > order.findIndex((o) => o.i === prev.current);
    placeLine(prev.current, i, true);
    const row = root.current.querySelectorAll('.route-row')[order.findIndex((o) => o.i === i)];
    if (row) { const r = row.getBoundingClientRect(); pulseBackground({ section: 'studios', cx: r.left + 24, cy: r.top + r.height / 2, kind: 'gust' }); }
    prev.current = i;
    setShowMap(false);
    setSel(i);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => {
      const parts = root.current.querySelectorAll('.studio-media .ph');
      if (reduce) { gsap.fromTo(parts, { opacity: 0 }, { opacity: 1, duration: 0.3 }); return; }
      gsap.fromTo(
        parts,
        { clipPath: down ? 'inset(0% 0% 100% 0%)' : 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.75, ease: 'power3.inOut', stagger: 0.08 }
      );
      gsap.fromTo(root.current.querySelectorAll('.studio-details > *'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out', stagger: 0.04 });
    });
  });

  const onEnter = (i) => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => select(i), 160);
  };
  const onLeave = () => clearTimeout(hoverTimer.current);

  const onKey = (e) => {
    const at = order.findIndex((o) => o.i === sel);
    let n = null;
    if (e.key === 'ArrowDown') n = Math.min(order.length - 1, at + 1);
    if (e.key === 'ArrowUp') n = Math.max(0, at - 1);
    if (n === null) return;
    e.preventDefault();
    select(order[n].i);
    root.current.querySelectorAll('.route-row')[n].focus();
  };

  const s = STUDIOS[sel];
  const pics = [1, 2, 3].map((n) => img(`studio-${s.id}-${n}`, n === 1 ? 1400 : 900));
  const waText = encodeURIComponent(`Hi Lilates ${s.name}, I'd like to book a session.`);

  return (
    <section className="panel fit linen has-live" id="studios" aria-labelledby="studios-h" ref={root}>
      <LiveBackground kind="palms" />
      <div className="studios">
        <div className="studio-index">
          <h2 id="studios-h" data-split>Seven studios, two islands</h2>
          <div className="route" data-reveal-group=".route-row, .route-group" role="listbox" aria-label="Studios" onKeyDown={onKey}>
            <span className="route-line" aria-hidden="true" />
            <span className="route-draw" aria-hidden="true" />
            {GROUPS.map((g) => (
              <div key={g} role="group" aria-label={g} style={{ display: 'contents' }}>
                <p className="route-group" aria-hidden="true">{g}</p>
                {order.filter((o) => o.s.island === g).map(({ s: st, i }) => (
                  <button
                    key={st.id}
                    className="route-row"
                    role="option"
                    aria-selected={sel === i}
                    tabIndex={sel === i ? 0 : -1}
                    onClick={() => select(i)}
                    onMouseEnter={() => onEnter(i)}
                    onMouseLeave={onLeave}
                  >
                    <span className="n">{st.name}</span>
                    <span className="t">{st.town}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="studio-stage">
          <div className="studio-media" aria-live="polite">
            <div className="ph main zoom" data-reveal-img="slide">
              {showMap ? (
                <iframe src={s.map} title={`Map of ${s.full}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              ) : s.video ? (
                <video key={s.id} muted loop playsInline preload="none" poster={pics[0]} aria-label={`${s.full} studio`}>
                  <source src={`/video/${s.video}.mp4`} type="video/mp4" />
                </video>
              ) : (
                <img src={pics[0]} alt={`${s.full} studio`} loading="lazy" decoding="async" />
              )}
            </div>
            <div className="side">
              <div className="ph zoom" data-reveal-img="slide"><img src={pics[1]} alt={`Inside ${s.full}`} loading="lazy" decoding="async" /></div>
              <div className="ph zoom" data-reveal-img="slide"><img src={pics[2]} alt={`A session at ${s.full}`} loading="lazy" decoding="async" /></div>
            </div>
          </div>
          <div className="studio-details" data-reveal>
            <div>
              <h3>{s.full}</h3>
              <p className="desc">{s.text}</p>
            </div>
            <div className="studio-facts">
              <span>{s.address}</span>
              <a href={`tel:+${s.wa}`}>{s.phone}</a>
              {s.email && <a href={`mailto:${s.email}`}>{s.email}</a>}
            </div>
            <div className="studio-actions">
              <a href="#book" className="btn btn-ink btn-sm" onClick={() => requestBooking({ studio: s.id })}>Book here</a>
              <a href={`https://wa.me/${s.wa}?text=${waText}`} className="btn btn-ghost-dark btn-sm" target="_blank" rel="noopener noreferrer">WhatsApp</a>
              <button className="btn btn-ghost-dark btn-sm" aria-pressed={showMap} onClick={() => setShowMap((m) => !m)}>
                {showMap ? 'Show photos' : 'Map'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
