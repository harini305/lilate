'use client';
import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { STORY_TABS, img } from '@/lib/content';

// A coil drawn across 100 units; scaled to the active tab so it "stretches" between tabs.
const COIL = (() => {
  let d = 'M0 6';
  const loops = 5;
  for (let i = 0; i < loops; i++) {
    const x = (i / loops) * 100;
    const s = 100 / loops;
    d += ` C${(x + s * 0.25).toFixed(2)} 0 ${(x + s * 0.75).toFixed(2)} 0 ${(x + s).toFixed(2)} 6 S${(x + s * 0.75).toFixed(2)} 12 ${(x + s * 0.5).toFixed(2)} 6`;
  }
  return d;
})();

export default function Story() {
  const [tab, setTab] = useState(0);
  const root = useRef(null);
  const prev = useRef(0);
  const { contextSafe } = useGSAP({ scope: root });

  const placeSpring = contextSafe((i, animate = true) => {
    const btn = root.current.querySelectorAll('.tab')[i];
    const spring = root.current.querySelector('.tab-spring');
    if (!btn || !spring) return;
    const pad = i === 0 ? 0 : 14;
    const x = btn.offsetLeft + pad;
    const w = btn.offsetWidth - pad - 14;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.to(spring, { x, scaleX: w / 100, duration: animate && !reduce ? 0.7 : 0, ease: 'elastic.out(1, 0.65)' });
  });

  useGSAP(() => {
    placeSpring(0, false);
    const ro = new ResizeObserver(() => placeSpring(prev.current, false));
    ro.observe(root.current);
    return () => ro.disconnect();
  }, { scope: root });

  const select = contextSafe((i) => {
    if (i === prev.current) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const layers = root.current.querySelectorAll('.story-layer');
    const from = layers[prev.current];
    const to = layers[i];
    gsap.set(layers, { zIndex: 0 });
    gsap.set(from, { zIndex: 1 });
    gsap.set(to, { zIndex: 2, autoAlpha: 1 });
    if (reduce) {
      gsap.fromTo(to, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    } else {
      const parts = to.querySelectorAll('.ph');
      gsap.fromTo(parts, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.85, ease: 'power3.inOut', stagger: 0.12 });
      gsap.fromTo(to.querySelectorAll('img'), { scale: 1.08 }, { scale: 1, duration: 1.1, ease: 'power3.out' });
      gsap.fromTo(root.current.querySelector('.tab-panel'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' });
    }
    prev.current = i;
    setTab(i);
    placeSpring(i);
  });

  const onKey = (e) => {
    const n = STORY_TABS.length;
    let i = null;
    if (e.key === 'ArrowRight') i = (tab + 1) % n;
    if (e.key === 'ArrowLeft') i = (tab - 1 + n) % n;
    if (e.key === 'Home') i = 0;
    if (e.key === 'End') i = n - 1;
    if (i === null) return;
    e.preventDefault();
    select(i);
    root.current.querySelectorAll('.tab')[i].focus();
  };

  const t = STORY_TABS[tab];

  return (
    <section className="panel fit linen" id="story" aria-labelledby="story-h" ref={root}>
      <div className="story">
        <div className="story-text">
          <h2 id="story-h" data-split>Strength, balance, transformation</h2>
          <div data-reveal>
            <div className="tabs" role="tablist" aria-label="Our story" onKeyDown={onKey}>
              {STORY_TABS.map((s, i) => (
                <button
                  key={s.id}
                  className="tab"
                  role="tab"
                  id={`tab-${s.id}`}
                  aria-selected={tab === i}
                  aria-controls="story-panel"
                  tabIndex={tab === i ? 0 : -1}
                  onClick={() => select(i)}
                >
                  {s.label}
                </button>
              ))}
              <svg className="tab-spring" viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true">
                <path d={COIL} />
              </svg>
            </div>
          </div>
          <div className="tab-panel" data-reveal role="tabpanel" id="story-panel" aria-labelledby={`tab-${t.id}`}>
            {t.body.map((p) => <p key={p}>{p}</p>)}
            {t.chips && (
              <ul className="chips">
                {t.chips.map((c) => <li className="chip" key={c}>{c}</li>)}
              </ul>
            )}
            {t.quote && <p className="quote">“{t.quote}”</p>}
            {t.sign && <p className="tab-sign">{t.sign}</p>}
          </div>
          <div className="ph story-strip zoom" data-reveal-img="slide">
            <img src={img('team-thamrin', 1200)} alt="The Lilates team in front of the studio logo wall" loading="lazy" decoding="async" />
          </div>
        </div>
        <div className="story-photos" data-reveal-img="chev">
          {STORY_TABS.map((s, i) => (
            <div className="story-layer" key={s.id} style={{ zIndex: i === 0 ? 2 : 0, visibility: i === 0 ? 'visible' : 'hidden' }}>
              <div className="ph big chev">
                <img src={img(s.photos[0].id, s.photos[0].w)} alt={s.photos[0].alt} loading="lazy" decoding="async" />
              </div>
              <div className="small">
                <div className="ph">
                  <img src={img(s.photos[1].id, s.photos[1].w)} alt={s.photos[1].alt} loading="lazy" decoding="async" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
