'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { Category, SiteContent } from '@/lib/schema';
import { todayIn } from '@/lib/pricing';
import { onBooking, whatsappUrl } from './util';

const PHONE = /^(\+94|0)\s?\d{2}\s?\d{3}\s?\d{4}$/;
const subscribe = () => () => {};

/** Collects a booking request and hands it to WhatsApp. */
export function BookingForm({ categories, salon }: { categories: Category[]; salon: SiteContent['salon'] }) {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState('');
  const minDate = useSyncExternalStore(subscribe, () => todayIn(salon.timezone), () => '');

  useEffect(
    () =>
      onBooking((service) => {
        const select = form.current?.elements.namedItem('service') as HTMLSelectElement | null;
        if (select && service) select.value = service;
      }),
    [],
  );

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    const found: Record<string, string> = {};
    if ((data.name ?? '').trim().length < 2) found.name = 'Please enter your name.';
    if (!PHONE.test((data.phone ?? '').trim())) found.phone = 'Enter a number like 071 234 5678.';
    if (!data.service) found.service = 'Please choose a service.';
    if (!data.date || data.date < minDate) found.date = 'Please pick a date, today or later.';
    if (!data.time) found.time = 'Please choose a time.';
    setErrors(found);
    if (Object.keys(found).length) return;

    const lines = [
      `Hello ${salon.name}, I would like to book an appointment.`,
      `Name: ${data.name}`,
      `Phone: ${data.phone}`,
      `Service: ${data.service}`,
      `Date: ${data.date}`,
      `Time: ${data.time}`,
      data.note ? `Note: ${data.note}` : '',
    ].filter(Boolean);
    const url = whatsappUrl(salon.whatsapp, lines.join('\n'));
    setSent(url);
    window.open(url, '_blank', 'noopener');
  };

  const field = (name: string, label: string, control: React.ReactNode, wide = false) => (
    <label className={`field ${wide ? 'sm:col-span-2' : ''}`}>
      <span>{label}</span>
      {control}
      {errors[name] && <em role="alert">{errors[name]}</em>}
    </label>
  );
  const invalid = (name: string) => ({ name, 'aria-invalid': Boolean(errors[name]) });

  return (
    <form ref={form} onSubmit={submit} noValidate className="rounded-lg border border-gold/25 bg-ink/70 p-5 sm:p-7">
      <div className="grid gap-4 sm:grid-cols-2">
        {field('name', 'Your name', <input {...invalid('name')} type="text" autoComplete="name" />)}
        {field('phone', 'Phone number', <input {...invalid('phone')} type="tel" autoComplete="tel" placeholder="07X XXX XXXX" />)}
        {field('service', 'Service', (
          <select {...invalid('service')} defaultValue="">
            <option value="" disabled>Choose a service</option>
            {categories.map((cat) => (
              <optgroup key={cat.id} label={cat.label}>
                {cat.services.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
              </optgroup>
            ))}
          </select>
        ), true)}
        {field('date', 'Date', <input {...invalid('date')} type="date" min={minDate} />)}
        {field('time', 'Preferred time', <input {...invalid('time')} type="time" />)}
        {field('note', 'Anything we should know? (optional)', <textarea name="note" rows={2} maxLength={400} />, true)}
      </div>
      <button type="submit" className="btn-gold mt-5 w-full">Send request on WhatsApp</button>
      <p className="mt-4 text-center text-sm text-cream/60" aria-live="polite">
        {sent ? (
          <>Press send in WhatsApp to finish. <a href={sent} target="_blank" rel="noopener" className="text-gold underline">Open again</a></>
        ) : (
          'Your booking is confirmed once the salon replies.'
        )}
      </p>
    </form>
  );
}
