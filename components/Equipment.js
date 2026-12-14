'use client';
import { useState } from 'react';
import { EQUIPMENT, PROPS, img } from '@/lib/content';

export default function Equipment() {
  const [flipped, setFlipped] = useState(-1);
  const [prop, setProp] = useState(0);
  const touch = () => typeof window !== 'undefined' && !window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  return (
    <section className="panel fit ink" id="equipment" aria-labelledby="equipment-h">
      <div className="equip">
        <div className="equip-head">
          <h2 id="equipment-h" data-split>Inside every studio</h2>
          <p data-reveal>Every Lilates studio is fully equipped. Turn a card to see what each apparatus does.</p>
        </div>
        <div className="flip-row">
          {EQUIPMENT.map((e, i) => (
            <div
              key={e.name}
              className={`flip${flipped === i ? ' is-flipped' : ''}`}
              tabIndex={0}
              onClick={() => touch() && setFlipped((f) => (f === i ? -1 : i))}
              data-reveal-img="flip"
            >
              <div className="flip-inner">
                <div className="face front">
                  <img src={img(e.img, 900)} alt={e.alt} loading="lazy" decoding="async" />
                  <div className="face-label">
                    <p className="display">{e.name}</p>
                    {e.sub && <span>{e.sub}</span>}
                  </div>
                </div>
                <div className="face back">
                  <p className="display">{e.name}</p>
                  <p>{e.text}</p>
                  <a href="#classes" onClick={(ev) => ev.stopPropagation()}>Try it in a class <span aria-hidden="true">→</span></a>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="props" data-reveal-group="button, .props-desc">
          <div role="group" aria-label="More equipment" style={{ display: 'contents' }}>
            {PROPS.map(([n], i) => (
              <button key={n} aria-pressed={prop === i} onClick={() => setProp(i)} onMouseEnter={() => setProp(i)} onFocus={() => setProp(i)}>
                {n}
              </button>
            ))}
          </div>
          <p className="props-desc" aria-live="polite">{PROPS[prop][1]}</p>
        </div>
      </div>
    </section>
  );
}
