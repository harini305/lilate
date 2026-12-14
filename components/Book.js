'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { STUDIOS, CLASSES, MARKETING, rezervSrc, img } from '@/lib/content';
import { BOOK_EVENT } from '@/lib/book';

const BALI = STUDIOS.filter((s) => s.island === 'Bali');
const JAVA = STUDIOS.filter((s) => s.island !== 'Bali');

export default function Book() {
  const [studio, setStudio] = useState('kerobokan');
  const [mode, setMode] = useState('timetable');
  const [cls, setCls] = useState('');
  const [near, setNear] = useState(false);
  const root = useRef(null);
  const nameRef = useRef(null);

  useEffect(() => {
    const apply = (d = {}) => {
      if (d.studio) setStudio(d.studio);
      if (d.cls) setCls(d.cls);
      const st = STUDIOS.find((s) => s.id === (d.studio || studio));
      setMode(st && st.booking === 'rezerv' && !d.form ? 'timetable' : 'form');
    };
    if (window.__lilatesBooking) apply(window.__lilatesBooking);
    const on = (e) => apply(e.detail);
    window.addEventListener(BOOK_EVENT, on);
    return () => window.removeEventListener(BOOK_EVENT, on);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Only create the third-party timetable when the section is close to the screen.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '600px 0px' });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);

  const st = STUDIOS.find((s) => s.id === studio);
  const pick = (s) => { setStudio(s.id); setMode(s.booking === 'rezerv' ? 'timetable' : 'form'); };

  const onTabsKey = (e) => {
    const all = [...BALI, ...JAVA];
    const at = all.findIndex((s) => s.id === studio);
    let n = null;
    if (e.key === 'ArrowRight') n = (at + 1) % all.length;
    if (e.key === 'ArrowLeft') n = (at - 1 + all.length) % all.length;
    if (n === null) return;
    e.preventDefault();
    pick(all[n]);
    root.current.querySelectorAll('.studio-tabs button')[n].focus();
  };

  const submit = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const c = CLASSES.find((x) => x.id === f.get('class'));
    const lines = [
      `Hi ${st.full}, I'd like to book a session.`,
      `Name: ${f.get('name')}`,
      c ? `Class: ${c.name}` : '',
      f.get('when') ? `Preferred day and time: ${f.get('when')}` : '',
      f.get('message') ? `Message: ${f.get('message')}` : '',
    ].filter(Boolean);
    window.open(`https://wa.me/${st.wa}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
  };

  const tab = (s) => (
    <button key={s.id} role="tab" aria-selected={studio === s.id} tabIndex={studio === s.id ? 0 : -1} aria-controls="book-panel" onClick={() => pick(s)}>
      {s.name}
    </button>
  );

  return (
    <section className="panel fit-footer linen" id="book" aria-labelledby="book-h" ref={root}>
      <div className="book">
        <aside className="book-side">
          <h2 id="book-h" data-split>Book a session</h2>
          <p data-reveal>Choose your studio. Bali studios book on the live timetable; Java studios reply on WhatsApp.</p>
          <div className="ph chev" data-reveal-img="wipe">
            <img src={img('book', 1000)} alt="A quiet Lilates studio with reformers and a Cadillac" loading="lazy" decoding="async" />
          </div>
          <p className="policy" data-reveal>Cancel at least 12 hours before your session. Packages are non-refundable. <Link href="/policies" prefetch={false}>Read the policies</Link></p>
          <div className="contact" data-reveal>
            <a href={`tel:${MARKETING.tel}`}>{MARKETING.phone}</a>
            <a href={`mailto:${MARKETING.email}`}>{MARKETING.email}</a>
          </div>
        </aside>

        <div className="book-main">
          <div className="studio-tabs" data-reveal-group="button, .grp" role="tablist" aria-label="Studio" onKeyDown={onTabsKey}>
            <span className="grp" aria-hidden="true">Bali</span>
            {BALI.map(tab)}
            <span className="sep" aria-hidden="true" />
            <span className="grp" aria-hidden="true">Central Java</span>
            {JAVA.map(tab)}
          </div>

          <div className="book-panel" data-reveal id="book-panel" role="tabpanel" aria-label={st.full}>
            {mode === 'timetable' && st.rezerv ? (
              <>
                {near ? (
                  <iframe key={st.id} src={rezervSrc(st)} title={`${st.full} timetable`} loading="lazy" />
                ) : (
                  <div style={{ flex: 1 }} />
                )}
                <div className="note">
                  <span>Live timetable for {st.full}. Booking finishes on Rezerv.</span>
                  <button onClick={() => setMode('form')}>Prefer WhatsApp?</button>
                </div>
              </>
            ) : (
              <form className="form" onSubmit={submit}>
                <div className="full">
                  <h3>Message {st.full}</h3>
                  <p className="sub">{st.address}</p>
                </div>
                <div className="field">
                  <label htmlFor="bk-name">Your name</label>
                  <input id="bk-name" name="name" ref={nameRef} required autoComplete="name" />
                </div>
                <div className="field">
                  <label htmlFor="bk-class">Class</label>
                  <select id="bk-class" name="class" value={cls} onChange={(e) => setCls(e.target.value)}>
                    <option value="">Not sure yet</option>
                    {CLASSES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="field full">
                  <label htmlFor="bk-when">Preferred day and time</label>
                  <input id="bk-when" name="when" autoComplete="off" placeholder="Tuesday morning…" />
                </div>
                <div className="field full">
                  <label htmlFor="bk-msg">Message</label>
                  <textarea id="bk-msg" name="message" rows={3} autoComplete="off" placeholder="Anything your trainer should know: injury, scoliosis, pregnancy…" />
                </div>
                <div className="form-actions full">
                  <button className="btn btn-ink" type="submit">Continue on WhatsApp</button>
                  {st.rezerv ? (
                    <button type="button" className="btn btn-ghost-dark btn-sm" onClick={() => setMode('timetable')}>Back to timetable</button>
                  ) : (
                    <small>Opens WhatsApp with your message ready to send to {st.phone}.</small>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
