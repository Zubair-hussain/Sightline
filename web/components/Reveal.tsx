'use client';
import { useEffect } from 'react';

/** Fades and lifts any [data-reveal] element into view the first time it scrolls on screen; does nothing without JavaScript. */
export function Reveal() {
  useEffect(() => {
    const root = document.documentElement;
    const items = [...document.querySelectorAll<HTMLElement>('[data-reveal]')];
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { items.forEach((e) => e.classList.add('in')); return; }
    root.classList.add('rv');
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach((e) => io.observe(e));
    return () => { io.disconnect(); root.classList.remove('rv'); };
  }, []);
  return null;
}
