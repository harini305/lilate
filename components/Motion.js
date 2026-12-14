'use client';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Global reveal system, played once per element, in the site's "tension and release" language.
//   [data-split]            heading lines rise out of a mask with a slight spring overshoot
//   [data-intro]            hero copy, played on load after the headline
//   [data-reveal]           a block rises and fades in
//   [data-reveal-group="sel"] the matching children (or direct children) rise one after another
//   [data-reveal-img="kind"] a photo opens: rise | chev | slide | iris | wipe | flip
// Content is never hidden without JS: the .js class is only added by the boot script, and is removed
// again after 2s if this never runs. Reduced motion shows everything at once.

const IMG_FROM = {
  rise: 'inset(100% 0% 0% 0%)',
  slide: 'inset(0% 100% 0% 0%)',
  iris: 'circle(0% at 50% 55%)',
  wipe: 'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)',
};
const IMG_TO = {
  rise: 'inset(0% 0% 0% 0%)',
  slide: 'inset(0% 0% 0% 0%)',
  iris: 'circle(75% at 50% 55%)',
  wipe: 'polygon(0% 0%, 140% 0%, 100% 100%, 0% 100%)',
};
// The emblem's chevron, rising from below: top edge points (left, apex, right) as one value.
const chev = (t) => `polygon(0% ${t + 18}%, 50% ${t}%, 100% ${t + 18}%, 100% 140%, 0% 140%)`;

// Split a heading into masked lines. Keeps the original nodes so they can be put back untouched.
function split(el) {
  const orig = [...el.childNodes];
  const text = el.textContent.trim().split(/\s+/);
  el.textContent = '';
  const words = text.map((w, i) => {
    const s = document.createElement('span');
    s.textContent = w;
    s.style.display = 'inline-block';
    el.appendChild(s);
    if (i < text.length - 1) el.appendChild(document.createTextNode(' '));
    return s;
  });
  const lines = [];
  let top = null;
  words.forEach((w) => {
    if (w.offsetTop !== top) { lines.push([]); top = w.offsetTop; }
    lines[lines.length - 1].push(w.textContent);
  });
  el.textContent = '';
  const inner = lines.map((l) => {
    const o = document.createElement('span');
    o.className = 'sl';
    const i = document.createElement('span');
    i.className = 'sl-i';
    i.textContent = l.join(' ');
    o.appendChild(i);
    el.appendChild(o);
    return i;
  });
  el.setAttribute('aria-label', text.join(' '));
  return { inner, revert: () => { el.replaceChildren(...orig); el.removeAttribute('aria-label'); } };
}

// Active splits, so a cleanup (unmount, React dev double-run) can always put the text back.
const live = new Set();
function headline(el, delay = 0) {
  const s = split(el);
  live.add(s);
  const done = () => { if (live.delete(s)) s.revert(); };
  gsap.set(el, { opacity: 1 });
  gsap.set(s.inner, { yPercent: 108 });
  return gsap.to(s.inner, { yPercent: 0, duration: 1, ease: 'back.out(1.25)', stagger: 0.09, delay, onComplete: done });
}

function revealImg(el) {
  const kind = el.dataset.revealImg || 'rise';
  const img = el.querySelector('img');
  if (img) {
    img.style.transition = 'none';
    gsap.fromTo(img, { scale: 1.16 }, {
      scale: 1, duration: 1.5, ease: 'power3.out', delay: 0.05,
      onComplete: () => { gsap.set(img, { clearProps: 'transform' }); img.style.transition = ''; },
    });
  }
  if (kind === 'flip') {
    return gsap.to(el, { opacity: 1, y: 0, rotationX: 0, duration: 1.05, ease: 'back.out(1.3)', onComplete: () => gsap.set(el, { clearProps: 'transform' }) });
  }
  if (kind === 'chev') {
    const o = { t: 122 };
    return gsap.to(o, {
      t: -20, duration: 1.25, ease: 'power3.inOut',
      onUpdate: () => { el.style.clipPath = chev(o.t); },
      onComplete: () => { el.style.clipPath = 'none'; },
    });
  }
  return gsap.fromTo(el, { clipPath: IMG_FROM[kind] }, { clipPath: IMG_TO[kind], duration: 1.15, ease: 'power3.inOut', onComplete: () => { el.style.clipPath = 'none'; } });
}

function groupItems(el) {
  const sel = el.dataset.revealGroup;
  return sel ? [...el.querySelectorAll(sel)] : [...el.children];
}

export default function Motion() {
  useGSAP(() => {
    window.__lilMotion = true;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Start states for things CSS doesn't already hide.
      document.querySelectorAll('[data-reveal-group]').forEach((g) => gsap.set(groupItems(g), { opacity: 0, y: 18 }));
      document.querySelectorAll('[data-reveal-img]').forEach((el) => {
        const kind = el.dataset.revealImg || 'rise';
        if (kind === 'flip') gsap.set(el, { opacity: 0, y: 70, rotationX: -24, transformPerspective: 900, transformOrigin: '50% 100%', clipPath: 'none' });
        else if (kind === 'chev') el.style.clipPath = chev(122);
        else gsap.set(el, { clipPath: IMG_FROM[kind] });
      });

      // Hero: plays on load.
      const hero = document.querySelector('.hero');
      if (hero) {
        const h1 = hero.querySelector('[data-split]');
        const base = hero.querySelector('.hero-frame > img');
        if (base) gsap.fromTo(base, { scale: 1.08 }, { scale: 1, duration: 1.8, ease: 'power3.out' });
        if (h1) headline(h1, 0.15);
        gsap.to(hero.querySelectorAll('[data-intro]'), { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12, delay: 0.55 });
      }

      const once = (el, fn, start = 'top 98%') => ScrollTrigger.create({ trigger: el, start, once: true, onEnter: fn });

      document.querySelectorAll('[data-split]').forEach((el) => { if (!el.closest('.hero')) once(el, () => headline(el)); });
      ScrollTrigger.batch('[data-reveal]', {
        start: 'top 98%',
        once: true,
        onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out', stagger: 0.1, delay: 0.15, overwrite: true }),
      });
      document.querySelectorAll('[data-reveal-group]').forEach((g) => once(g, () => gsap.to(groupItems(g), {
        opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.055, delay: 0.1, clearProps: 'transform',
      })));
      ScrollTrigger.batch('[data-reveal-img]', {
        start: 'top 96%',
        once: true,
        onEnter: (els) => els.forEach((el, i) => gsap.delayedCall(i * 0.12, () => revealImg(el))),
      });
      return () => { live.forEach((s) => s.revert()); live.clear(); };
    });

    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set('[data-reveal], [data-intro], [data-split]', { opacity: 1, y: 0 });
      gsap.set('[data-reveal-img]', { clipPath: 'none', opacity: 1 });
    });
    return () => mm.revert();
  });
  return null;
}
