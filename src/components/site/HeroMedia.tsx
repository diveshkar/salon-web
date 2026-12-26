'use client';

import { useEffect, useRef, useState } from 'react';
import { sized } from './util';

// Free stock clips carried over from the earlier site. See ASSETS.md.
const mixkit = (id: number) => `https://assets.mixkit.co/videos/${id}/${id}-720.mp4`;
const pexels = (id: number) => `https://videos.pexels.com/video-files/${id}/${id}-hd_1280_720_30fps.mp4`;
const CLIPS = [mixkit(357), pexels(7754865), mixkit(373), pexels(4855927), mixkit(40587)];
const HOLD_MS = 3500;

/** The cover photo, with optional background clips that fade in over it. */
export function HeroMedia({ cover, useVideo }: { cover: { url: string; alt: string }; useVideo: boolean }) {
  const [clip, setClip] = useState<number | null>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!useVideo || saveData || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    let current = 0;

    const play = async (index: number) => {
      const video = videos.current[index];
      if (!video || stopped) return;
      video.muted = true;
      try {
        await video.play();
        if (stopped) return;
        const previous = videos.current[current];
        current = index;
        setClip(index);
        if (previous && previous !== video) setTimeout(() => previous.pause(), 400);
      } catch {
        // Blocked or unreachable: the photo, or the last good clip, stays on screen.
      }
      timer = setTimeout(next, HOLD_MS);
    };
    const next = () => {
      const offScreen = document.hidden || window.scrollY > window.innerHeight;
      if (offScreen) timer = setTimeout(next, HOLD_MS);
      else void play((current + 1) % CLIPS.length);
    };
    void play(0);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [useVideo]);

  return (
    <>
      {cover.url && <img src={sized(cover.url, 1800)} alt={cover.alt} fetchPriority="high" className="hero-cover absolute inset-0 -z-20 h-full w-full object-cover" />}
      {useVideo &&
        CLIPS.map((src, i) => (
          <video key={src} ref={(el) => { videos.current[i] = el; }} src={src} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1}
            className={`hero-clip absolute inset-0 -z-20 h-full w-full object-cover transition-opacity duration-300 ${clip === i ? '' : 'opacity-0'} ${i === 1 ? 'hero-clip-dim' : ''}`} />
        ))}
      <div className="hero-shade absolute inset-0 -z-10" aria-hidden="true" />
    </>
  );
}
