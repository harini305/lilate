'use client';
import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { REVIEWS, img } from '@/lib/content';

// Review deck: drag or swipe the top card away and it tucks under the stack.
const DEPTH = 3;

export default function Reviews() {
  const [order, setOrder] = useState(REVIEWS.map((_, i) => i));
  const root = useRef(null);
  const busy = useRef(false);
  const { contextSafe } = useGSAP({ scope: root });

  const stackStyle = (pos) => {
    const p = Math.min(pos, DEPTH);
    return { y: p * 11, scale: 1 - p * 0.035, opacity: pos > DEPTH ? 0 : 1, zIndex: 10 - pos };
  };

  useGSAP(() => {
    root.current.querySelectorAll('.card').forEach((c) => {
      const pos = order.indexOf(Number(c.dataset.i));
      gsap.set(c, { ...stackStyle(pos), x: 0, rotate: 0 });
    });
  }, { scope: root, dependencies: [order] });

  const next = contextSafe((dir = 1) => {
    if (busy.current) return;
    busy.current = true;
    const topI = order[0];
    const card = root.current.querySelector(`.card[data-i="${topI}"]`);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finish = () => { busy.current = false; setOrder((o) => [...o.slice(1), o[0]]); };
    if (reduce) { gsap.to(card, { opacity: 0, duration: 0.2, onComplete: finish }); return; }
    const w = card.offsetWidth;
    const tl = gsap.timeline({ onComplete: finish });
    tl.to(card, { x: dir * w * 0.75, rotate: dir * 5, duration: 0.32, ease: 'power2.out' })
      .set(card, { zIndex: 1 })
      .to(card, { x: 0, rotate: 0, ...stackStyle(DEPTH), duration: 0.38, ease: 'power3.inOut' });
    order.slice(1).forEach((i, k) => {
      const c = root.current.querySelector(`.card[data-i="${i}"]`);
      tl.to(c, { ...stackStyle(k), duration: 0.38, ease: 'power3.out' }, 0.12);
    });
  });

  const onDown = contextSafe((e) => {
    if (busy.current) return;
    const card = e.currentTarget;
    if (Number(card.dataset.i) !== order[0]) return;
    card.setPointerCapture(e.pointerId);
    const x0 = e.clientX;
    const t0 = performance.now();
    let dx = 0;
    const move = (ev) => {
      dx = ev.clientX - x0;
      gsap.set(card, { x: dx, rotate: dx / 40 });
    };
    const up = () => {
      card.removeEventListener('pointermove', move);
      card.removeEventListener('pointerup', up);
      card.removeEventListener('pointercancel', up);
      const v = Math.abs(dx) / Math.max(1, performance.now() - t0);
      if (Math.abs(dx) > card.offsetWidth * 0.22 || v > 0.5) next(Math.sign(dx) || 1);
      else gsap.to(card, { x: 0, rotate: 0, duration: 0.4, ease: 'back.out(1.6)' });
    };
    card.addEventListener('pointermove', move);
    card.addEventListener('pointerup', up);
    card.addEventListener('pointercancel', up);
  });

  return (
    <section className="panel fit walnut" id="reviews" aria-labelledby="reviews-h" ref={root}>
      <div className="reviews">
        <div className="reviews-main">
          <h2 id="reviews-h" data-split>Real people, real results</h2>
          <div className="deck" data-reveal aria-live="polite">
            {REVIEWS.map((r, i) => (
              <figure
                key={r.name}
                data-i={i}
                className={`card${order[0] === i ? ' top' : ''}`}
                aria-hidden={order[0] !== i}
                onPointerDown={onDown}
              >
                <blockquote className={r.text.length > 420 ? 'long' : r.text.length > 250 ? 'mid' : ''}>“{r.text}”</blockquote>
                <figcaption>{r.name}</figcaption>
              </figure>
            ))}
          </div>
          <div className="deck-controls" data-reveal>
            <button className="btn btn-ghost-light btn-sm" onClick={() => next(1)}>Next review</button>
            <span className="hint">or swipe the card</span>
          </div>
        </div>
        <div className="reviews-photos">
          <div className="ph tall zoom" data-reveal-img="iris"><img src={img('review-2', 1000)} alt="A client and her Lilates trainer in front of a studio painting" loading="lazy" decoding="async" /></div>
          <div className="ph zoom" data-reveal-img="iris"><img src={img('review-1', 700)} alt="A long-time client with her trainer at Lilates" loading="lazy" decoding="async" /></div>
          <div className="ph zoom" data-reveal-img="iris"><img src={img('review-3', 700)} alt="A client laughing with her trainer during a session" loading="lazy" decoding="async" /></div>
        </div>
      </div>
    </section>
  );
}
