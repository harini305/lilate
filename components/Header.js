'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { NAV } from '@/lib/content';
import { requestBooking } from '@/lib/book';

export default function Header({ home = true }) {
  const [solid, setSolid] = useState(!home);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');

  useEffect(() => {
    if (!home) return;
    const onScroll = () => setSolid(window.scrollY > window.innerHeight * 0.85);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [home]);

  // Hide the header once the footer is on screen (Book + footer then own the screen).
  useEffect(() => {
    const footer = document.getElementById('site-footer');
    if (!footer) return;
    const io = new IntersectionObserver(([e]) => setHidden(e.isIntersecting), { threshold: 0.6 });
    io.observe(footer);
    return () => io.disconnect();
  }, []);

  // Current section for aria-current underline.
  useEffect(() => {
    if (!home) return;
    const ids = NAV.map((n) => n.href.slice(1));
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [home]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const href = (h) => (home ? h : `/${h}`);
  const book = () => { setOpen(false); requestBooking({}); };

  return (
    <>
      <header className={`header${solid || open ? ' is-solid' : ''}${hidden && !open ? ' is-hidden' : ''}${open ? ' menu-open' : ''}`}>
        <Link href="/" prefetch={false} className="header-logo" aria-label="Lilates home" onClick={() => setOpen(false)}>
          <img src="/brand/emblem.png" alt="Lilates" width="180" height="200" />
        </Link>
        <nav className="header-nav" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={href(n.href)} prefetch={false} aria-current={active === n.href.slice(1) ? 'true' : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        <Link href={href('#book')} prefetch={false} className="btn btn-mint btn-sm header-cta" onClick={book}>
          Book a session
        </Link>
        <button className="menu-toggle" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((v) => !v)}>
          {open ? 'Close' : 'Menu'} <span className="bars" aria-hidden="true" />
        </button>
      </header>
      <div id="mobile-menu" className={`mobile-menu${open ? ' open' : ''}`} aria-hidden={!open}>
        {NAV.map((n) => (
          <Link key={n.href} href={href(n.href)} prefetch={false} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
            {n.label}
          </Link>
        ))}
        <Link href={href('#book')} prefetch={false} className="btn btn-mint" onClick={book} tabIndex={open ? 0 : -1}>
          Book a session
        </Link>
      </div>
    </>
  );
}
