'use client';

import { useState } from 'react';
import type { SiteContent } from '@/lib/schema';
import { Carousel } from './Carousel';
import { CloseIcon } from './icons';
import { Modal, closeModal } from './Modal';
import { sized } from './util';

/** One tile per album, in the order the albums first appear. */
export function GalleryGrid({ images }: { images: SiteContent['gallery'] }) {
  const [open, setOpen] = useState<string | null>(null);
  const albums = [...new Set(images.map((i) => i.album))].map((name) => ({ name, images: images.filter((i) => i.album === name) }));
  const current = albums.find((a) => a.name === open);

  return (
    <>
      <div className="mt-8 grid auto-rows-[9rem] grid-cols-2 gap-3 sm:auto-rows-[13rem] sm:gap-4 md:grid-cols-3">
        {albums.map((album, i) => (
          <button key={album.name} type="button" aria-haspopup="dialog" aria-label={`Open ${album.name} photos`} onClick={() => setOpen(album.name)} className={`gallery-tile zoom photo relative block rounded-lg ${i === 0 ? 'col-span-2' : ''}`}>
            <img src={sized(album.images[0]!.url, i === 0 ? 1200 : 700)} alt={album.images[0]!.caption} loading="lazy" />
            <span className="absolute bottom-3 left-3 rounded bg-ink/85 px-3 py-1 text-xs text-gold-soft">{album.name} · {album.images.length}</span>
          </button>
        ))}
      </div>
      {current && (
        <Modal className="lightbox" label={`${current.name} photos`} onClose={() => setOpen(null)}>
          <div className="p-3 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-4">
              <h3 className="font-display text-3xl">{current.name}</h3>
              <button type="button" aria-label="Close photos" className="grid size-11 place-items-center rounded-full border border-cream/25 hover:border-gold hover:text-gold" onClick={(e) => closeModal(e.currentTarget)}><CloseIcon /></button>
            </div>
            <Carousel slides={current.images.map((i) => ({ id: i.id, url: i.url, alt: i.caption }))} label={`${current.name} photos`} stageClass="h-[min(32rem,55dvh)]" fit="object-contain" />
          </div>
        </Modal>
      )}
    </>
  );
}
