'use client';

import { useState } from 'react';
import type { SiteContent } from '@/lib/schema';
import type { Update } from './DetailsSections';
import { RowControls, Text, UploadButton, move, newId } from './fields';

export function GalleryEditor({ content, update }: { content: SiteContent; update: Update }) {
  const [album, setAlbum] = useState('The space');
  return (
    <>
      <div className="admin-card space-y-3">
        <h2 className="admin-title">Upload gallery photos</h2>
        <Text label="Album for new photos" path={['newAlbum']} value={album} onChange={setAlbum} />
        <UploadButton label="Upload photos" multiple onUploaded={(urls) => update((d) => {
          d.gallery.push(...urls.map((url) => ({ id: newId('g'), url, caption: '', album: album.trim() || 'Gallery' })));
        })} />
        <p className="text-xs text-cream/50">Only upload photos you own or have permission to use, and ask guests before showing their faces.</p>
      </div>
      {content.gallery.map((image, i) => (
        <div key={image.id} className="admin-card grid items-end gap-3 md:grid-cols-[6rem_1fr_1fr_auto]">
          <img src={image.url} alt="" loading="lazy" className="size-24 rounded-lg object-cover" />
          <Text label="Caption" path={['gallery', i, 'caption']} value={image.caption} onChange={(v) => update((d) => { d.gallery[i]!.caption = v; })} />
          <Text label="Album" path={['gallery', i, 'album']} value={image.album} onChange={(v) => update((d) => { d.gallery[i]!.album = v; })} />
          <RowControls index={i} count={content.gallery.length} name={image.caption || 'photo'} onMove={(by) => update((d) => { d.gallery = move(d.gallery, i, by); })} onRemove={() => update((d) => { d.gallery.splice(i, 1); })} />
        </div>
      ))}
    </>
  );
}

export function GroomEditor({ content, update }: { content: SiteContent; update: Update }) {
  const groom = content.groom;
  return (
    <>
      <div className="admin-card space-y-4">
        <Text label="Heading" path={['groom', 'title']} value={groom.title} onChange={(v) => update((d) => { d.groom.title = v; })} />
        <Text label="Introduction" rows={2} path={['groom', 'intro']} value={groom.intro} onChange={(v) => update((d) => { d.groom.intro = v; })} />
        <UploadButton label="Upload groom photos" multiple onUploaded={(urls) => update((d) => { d.groom.photos.push(...urls.map((url) => ({ id: newId('gr'), url, alt: 'Groom styling' }))); })} />
        <p className="text-xs text-cream/50">The section is hidden when there are no photos.</p>
      </div>
      {groom.photos.map((photo, i) => (
        <div key={photo.id} className="admin-card grid items-end gap-3 md:grid-cols-[6rem_1fr_auto]">
          <img src={photo.url} alt="" loading="lazy" className="size-24 rounded-lg object-cover" />
          <Text label="Caption" path={['groom', 'photos', i, 'alt']} value={photo.alt} onChange={(v) => update((d) => { d.groom.photos[i]!.alt = v; })} />
          <RowControls index={i} count={groom.photos.length} name={photo.alt || 'photo'} onMove={(by) => update((d) => { d.groom.photos = move(d.groom.photos, i, by); })} onRemove={() => update((d) => { d.groom.photos.splice(i, 1); })} />
        </div>
      ))}
    </>
  );
}
