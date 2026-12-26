'use client';

import { useEffect } from 'react';

/** Fades in [data-reveal] blocks as they scroll into view. Nothing is hidden without JavaScript. */
export function Reveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('reveal-in');
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.08 },
    );
    for (const el of document.querySelectorAll('[data-reveal]')) {
      if (el.getBoundingClientRect().top < window.innerHeight) continue;
      el.classList.add('reveal');
      observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);
  return null;
}
