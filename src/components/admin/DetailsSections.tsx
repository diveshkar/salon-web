'use client';

import type { SiteContent } from '@/lib/schema';
import { Check, ImageField, Lines, RowControls, Text, move, newId } from './fields';

export type Update = (change: (draft: SiteContent) => void) => void;
interface Props { content: SiteContent; update: Update }

export function DetailsSection({ content, update }: Props) {
  const s = content.salon;
  type Key = Exclude<keyof SiteContent['salon'], 'hours' | 'policies' | 'timezone'>;
  const field = (key: Key, label: string, hint?: string) => (
    <Text key={key} label={label} hint={hint} path={['salon', key]} value={s[key]} onChange={(v) => update((d) => { d.salon[key] = v; })} />
  );
  return (
    <>
      <div className="admin-card grid gap-4 md:grid-cols-2">
        {field('name', 'Salon name')}
        {field('descriptor', 'Line under the name')}
        {field('slogan', 'Slogan')}
        {field('promise', 'Promise')}
        {field('city', 'Town')}
        {field('address', 'Address')}
        {field('phoneDisplay', 'Phone as shown')}
        {field('phoneE164', 'Phone for tap to call', 'Like +94771234567')}
        {field('whatsapp', 'WhatsApp number', 'Digits with country code, like 94771234567')}
        {field('mapsUrl', 'Map link')}
        {field('facebook', 'Facebook link')}
        {field('instagram', 'Instagram link')}
        {field('tiktok', 'TikTok link')}
        {field('currencyCode', 'Currency code')}
        {field('currencySymbol', 'Currency symbol')}
        {field('demoNotice', 'Demo notice', 'Shown on the site and hides it from search engines. Clear it before launch.')}
        <label className="field">
          <span>Time zone for offer dates</span>
          <select value={s.timezone} onChange={(e) => update((d) => { d.salon.timezone = e.target.value as typeof s.timezone; })}>
            {['Asia/Colombo', 'Asia/Kolkata', 'Asia/Dubai', 'Europe/London'].map((z) => <option key={z}>{z}</option>)}
          </select>
        </label>
      </div>
      <div className="admin-card space-y-3">
        <h2 className="admin-title">Opening hours</h2>
        {s.hours.length === 0 && <p className="text-sm text-cream/60">No hours yet. The site asks visitors to call.</p>}
        {s.hours.map((row, i) => (
          <div key={row.id} className="grid items-end gap-3 md:grid-cols-[1fr_1fr_auto]">
            <Text label="Days" path={['salon', 'hours', i, 'day']} value={row.day} onChange={(v) => update((d) => { d.salon.hours[i]!.day = v; })} />
            <Text label="Times" path={['salon', 'hours', i, 'time']} value={row.time} onChange={(v) => update((d) => { d.salon.hours[i]!.time = v; })} />
            <RowControls index={i} count={s.hours.length} name={row.day || 'hours row'} onMove={(by) => update((d) => { d.salon.hours = move(d.salon.hours, i, by); })} onRemove={() => update((d) => { d.salon.hours.splice(i, 1); })} />
          </div>
        ))}
        <button type="button" className="admin-btn" onClick={() => update((d) => { d.salon.hours.push({ id: newId('h'), day: '', time: '' }); })}>Add hours</button>
      </div>
      <div className="admin-card">
        <Lines label="Booking policies, shown with every service" path={['salon', 'policies']} value={s.policies} onChange={(v) => update((d) => { d.salon.policies = v; })} />
      </div>
    </>
  );
}

export function HeroSection({ content, update }: Props) {
  const h = content.hero;
  return (
    <div className="admin-card space-y-4">
      <Text label="Headline" path={['hero', 'headline']} value={h.headline} onChange={(v) => update((d) => { d.hero.headline = v; })} />
      <Text label="Highlighted last word" path={['hero', 'accent']} value={h.accent} onChange={(v) => update((d) => { d.hero.accent = v; })} />
      <Text label="Text under the headline" rows={2} path={['hero', 'subhead']} value={h.subhead} onChange={(v) => update((d) => { d.hero.subhead = v; })} />
      <Text label="Booking button text" path={['hero', 'ctaLabel']} value={h.ctaLabel} onChange={(v) => update((d) => { d.hero.ctaLabel = v; })} />
      <ImageField label="Cover image" path={['hero', 'cover']} value={h.cover} onChange={(v) => update((d) => { d.hero.cover = v; })} />
      <Check label="Play the stock background videos over the cover image" value={h.useVideo} onChange={(v) => update((d) => { d.hero.useVideo = v; })} />
    </div>
  );
}

export function AboutSection({ content, update }: Props) {
  const a = content.about;
  type Key = 'title' | 'stylistName' | 'stylistRole';
  const field = (key: Key, label: string) => <Text label={label} path={['about', key]} value={a[key]} onChange={(v) => update((d) => { d.about[key] = v; })} />;
  return (
    <div className="admin-card space-y-4">
      {field('title', 'Heading')}
      <Text label="About text" rows={6} hint="Leave an empty line between paragraphs" path={['about', 'body']} value={a.body} onChange={(v) => update((d) => { d.about.body = v; })} />
      <ImageField label="About image" path={['about', 'image']} value={a.image} onChange={(v) => update((d) => { d.about.image = v; })} />
      <Lines label="Highlights" path={['about', 'highlights']} value={a.highlights} onChange={(v) => update((d) => { d.about.highlights = v; })} />
      {field('stylistName', 'Stylist name')}
      {field('stylistRole', 'Stylist role')}
      <Lines label="Stylist details" path={['about', 'stylistDetails']} value={a.stylistDetails} onChange={(v) => update((d) => { d.about.stylistDetails = v; })} />
    </div>
  );
}
