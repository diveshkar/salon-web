'use client';

import { useState } from 'react';
import type { Service } from '@/lib/schema';
import { priceFor, todayIn } from '@/lib/pricing';
import { Price } from '@/components/site/Price';
import type { Update } from './DetailsSections';
import { Check, ImageField, Lines, Money, RowControls, Text, UploadButton, move, newId } from './fields';
import type { SiteContent } from '@/lib/schema';

const emptyService = (): Service => ({
  id: newId('svc'), name: 'New service', note: '', summary: '', priceMinor: null, duration: '', includes: [], beforeVisit: '', photos: [], featured: false, hidden: true,
});

export function ServicesEditor({ content, update }: { content: SiteContent; update: Update }) {
  const [categoryId, setCategoryId] = useState(content.categories[0]?.id);
  const [openId, setOpenId] = useState('');
  const c = content.categories.findIndex((x) => x.id === categoryId);
  const category = content.categories[c];
  const today = todayIn(content.salon.timezone);
  // Removing services or categories must also take them out of offers.
  const dropFromOffers = (d: SiteContent, ids: string[]) =>
    d.offers.forEach((o) => { o.serviceIds = o.serviceIds.filter((id) => !ids.includes(id)); });

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {content.categories.map((cat) => (
          <button key={cat.id} type="button" className="admin-btn" aria-pressed={cat.id === categoryId} onClick={() => setCategoryId(cat.id)}>
            {cat.label}{cat.hidden ? ' (hidden)' : ''}
          </button>
        ))}
        <button type="button" className="admin-btn" onClick={() => {
          const id = newId('cat');
          update((d) => { d.categories.push({ id, label: 'New category', title: 'New category', blurb: '', hidden: true, photo: { url: '', alt: '' }, services: [] }); });
          setCategoryId(id);
        }}>Add category</button>
      </div>

      {category && (
        <>
          <div key={category.id} className="admin-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="admin-title">Category</h2>
              <RowControls index={c} count={content.categories.length} name={category.label}
                onMove={(by) => update((d) => { d.categories = move(d.categories, c, by); })}
                onRemove={() => update((d) => { dropFromOffers(d, d.categories[c]!.services.map((s) => s.id)); d.categories.splice(c, 1); setCategoryId(d.categories[0]?.id); })} />
            </div>
            <Check label="Hidden from the public site" value={category.hidden} onChange={(v) => update((d) => { d.categories[c]!.hidden = v; })} />
            <div className="grid gap-4 md:grid-cols-2">
              <Text label="Tab label" path={['categories', c, 'label']} value={category.label} onChange={(v) => update((d) => { d.categories[c]!.label = v; })} />
              <Text label="Title" path={['categories', c, 'title']} value={category.title} onChange={(v) => update((d) => { d.categories[c]!.title = v; })} />
            </div>
            <Text label="Description" rows={2} path={['categories', c, 'blurb']} value={category.blurb} onChange={(v) => update((d) => { d.categories[c]!.blurb = v; })} />
            <ImageField label="Category photo" path={['categories', c, 'photo']} value={category.photo} onChange={(v) => update((d) => { d.categories[c]!.photo = v; })} />
          </div>

          {category.services.map((service, s) => {
            const open = openId === service.id;
            const path = ['categories', c, 'services', s];
            const set = (change: (x: Service) => void) => update((d) => { change(d.categories[c]!.services[s]!); });
            return (
              <div key={service.id} className="admin-card space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button type="button" className="text-left font-display text-xl" aria-expanded={open} onClick={() => setOpenId(open ? '' : service.id)}>
                    {service.name || 'Unnamed service'} {service.hidden && <span className="font-sans text-xs text-gold">Hidden</span>}
                  </button>
                  <span className="flex flex-wrap items-center gap-3 text-gold-soft">
                    <Price price={priceFor(service, content.offers, today)} currency={content.salon} />
                    <button type="button" className="admin-btn" onClick={() => setOpenId(open ? '' : service.id)}>{open ? 'Close' : 'Edit'}</button>
                    <RowControls index={s} count={category.services.length} name={service.name}
                      onMove={(by) => update((d) => { d.categories[c]!.services = move(d.categories[c]!.services, s, by); })}
                      onRemove={() => update((d) => { dropFromOffers(d, [service.id]); d.categories[c]!.services.splice(s, 1); })} />
                  </span>
                </div>
                {open && (
                  <div className="space-y-4 border-t border-cream/10 pt-4">
                    <div className="flex flex-wrap gap-6">
                      <Check label="Hidden from the public site" value={service.hidden} onChange={(v) => set((x) => { x.hidden = v; })} />
                      <Check label="Signature service" value={service.featured} onChange={(v) => set((x) => { x.featured = v; })} />
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                      <Text label="Name" path={[...path, 'name']} value={service.name} onChange={(v) => set((x) => { x.name = v; })} />
                      <Text label="Short note" path={[...path, 'note']} value={service.note} onChange={(v) => set((x) => { x.note = v; })} />
                      <Money label={`Original price (${content.salon.currencySymbol})`} hint="Leave empty to show Price on request" path={[...path, 'priceMinor']} value={service.priceMinor} onChange={(v) => set((x) => { x.priceMinor = v; })} />
                      <Text label="Duration" placeholder="45 min" path={[...path, 'duration']} value={service.duration} onChange={(v) => set((x) => { x.duration = v; })} />
                    </div>
                    <Text label="Description" rows={3} path={[...path, 'summary']} value={service.summary} onChange={(v) => set((x) => { x.summary = v; })} />
                    <Lines label="What is included" path={[...path, 'includes']} value={service.includes} onChange={(v) => set((x) => { x.includes = v; })} />
                    <Text label="Before your visit" rows={2} path={[...path, 'beforeVisit']} value={service.beforeVisit} onChange={(v) => set((x) => { x.beforeVisit = v; })} />
                    <div className="space-y-3">
                      <h3 className="admin-title">Photos</h3>
                      {service.photos.map((photo, p) => (
                        <div key={photo.id} className="grid items-end gap-3 md:grid-cols-[5rem_1fr_auto]">
                          <img src={photo.url} alt="" className="size-20 rounded-lg object-cover" />
                          <Text label="Caption" path={[...path, 'photos', p, 'alt']} value={photo.alt} onChange={(v) => set((x) => { x.photos[p]!.alt = v; })} />
                          <RowControls index={p} count={service.photos.length} name={photo.alt || 'photo'} onMove={(by) => set((x) => { x.photos = move(x.photos, p, by); })} onRemove={() => set((x) => { x.photos.splice(p, 1); })} />
                        </div>
                      ))}
                      <UploadButton label="Upload photos" multiple onUploaded={(urls) => set((x) => { x.photos.push(...urls.map((url) => ({ id: newId('p'), url, alt: x.name }))); })} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          <button type="button" className="admin-btn" onClick={() => {
            const service = emptyService();
            update((d) => { d.categories[c]!.services.push(service); });
            setOpenId(service.id);
          }}>Add service</button>
        </>
      )}
    </>
  );
}
