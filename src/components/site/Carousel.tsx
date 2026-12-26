'use client';

import { useRef, useState } from 'react';
import { NextIcon, PrevIcon } from './icons';
import { sized } from './util';

export interface Slide {
  id: string;
  url: string;
  alt: string;
}

const SWIPE_PX = 45;

/** Photo viewer with arrows, keyboard, swipe and a thumbnail strip. */
export function Carousel({ slides, label, stageClass, fit = 'object-cover' }: { slides: Slide[]; label: string; stageClass: string; fit?: string }) {
  const [index, setIndex] = useState(0);
  const swipeFrom = useRef<number | null>(null);
  if (slides.length === 0) return null;
  const count = slides.length;
  const current = slides[index % count]!;
  const show = (to: number) => setIndex((to + count) % count);
  const near = (i: number) => i === index || i === (index + 1) % count || i === (index - 1 + count) % count;

  return (
    <div className="min-w-0">
      <div
        className={`suite-frame relative touch-pan-y select-none overflow-hidden rounded-lg bg-black/40 ${stageClass}`}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          show(index + (e.key === 'ArrowLeft' ? -1 : 1));
        }}
        onPointerDown={(e) => (swipeFrom.current = e.clientX)}
        onPointerUp={(e) => {
          const distance = swipeFrom.current === null ? 0 : e.clientX - swipeFrom.current;
          swipeFrom.current = null;
          if (Math.abs(distance) >= SWIPE_PX) show(index + (distance < 0 ? 1 : -1));
        }}
      >
        {slides.map((slide, i) =>
          near(i) ? (
            <img key={slide.id} src={slide.url} alt={i === index ? slide.alt : ''} draggable={false} loading="lazy" className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${fit} ${i === index ? '' : 'opacity-0'}`} />
          ) : null,
        )}
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-linear-to-t from-ink/90 to-transparent p-4 pt-12">
          <p className="font-display text-xl text-cream sm:text-2xl" aria-live="polite">
            {current.alt} <span className="whitespace-nowrap text-sm text-cream/60">{(index % count) + 1} / {count}</span>
          </p>
          {count > 1 && (
            <span className="flex shrink-0 gap-2">
              <button type="button" className="suite-arrow" aria-label="Previous photo" onClick={() => show(index - 1)}><PrevIcon /></button>
              <button type="button" className="suite-arrow" aria-label="Next photo" onClick={() => show(index + 1)}><NextIcon /></button>
            </span>
          )}
        </div>
      </div>
      {count > 1 && (
        <ul className="suite-strip mt-3 flex gap-2 overflow-x-auto pb-2">
          {slides.map((slide, i) => (
            <li key={slide.id} className="shrink-0">
              <button type="button" className="thumb photo block h-14 w-20 rounded-md" aria-pressed={i === index} aria-label={`Show photo: ${slide.alt}`} onClick={() => show(i)}>
                <img src={sized(slide.url, 240)} alt="" loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
