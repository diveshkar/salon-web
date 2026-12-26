'use client';

import { useRef, useState } from 'react';
import type { Category, Offer, Service, SiteContent } from '@/lib/schema';
import { priceFor } from '@/lib/pricing';
import { Carousel } from './Carousel';
import { CheckIcon, CloseIcon, NextIcon } from './icons';
import { Modal, closeModal } from './Modal';
import { Price } from './Price';
import { requestBooking, sized, whatsappUrl } from './util';

interface Props {
  categories: Category[];
  offers: Offer[];
  today: string;
  salon: SiteContent['salon'];
}

export function ServicesSection({ categories, offers, today, salon }: Props) {
  const [activeId, setActiveId] = useState(categories[0]?.id);
  const [selected, setSelected] = useState<Service | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = categories.find((c) => c.id === activeId) ?? categories[0];
  if (!active) return null;

  const step = (from: number, by: number) => {
    const to = (from + by + categories.length) % categories.length;
    setActiveId(categories[to]!.id);
    tabs.current[to]?.focus();
  };

  return (
    <section id="services" className="bg-cream py-12 text-ink lg:py-16">
      <div data-reveal className="wrap md:text-center">
        <p className="eyebrow !text-gold-deep md:justify-center">The menu</p>
        <h2 className="h2 mt-4 lg:text-6xl">Services and prices</h2>
        <p className="mt-4 max-w-xl text-ink/65 md:mx-auto">Choose a category, then open a service to see its photos and book it.</p>
        {salon.demoNotice && <p className="mt-3 text-sm font-semibold text-gold-deep">{salon.demoNotice}</p>}
      </div>

      <div className="mx-auto mt-7 max-w-6xl px-4 sm:px-6">
        <div role="tablist" aria-label="Service categories" className="flex flex-wrap justify-center gap-2">
          {categories.map((cat, i) => (
            <button key={cat.id} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`tab-${cat.id}`} aria-controls="service-panel" aria-selected={active.id === cat.id} tabIndex={active.id === cat.id ? 0 : -1} className="price-tab" onClick={() => setActiveId(cat.id)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') { e.preventDefault(); step(i, 1); }
                if (e.key === 'ArrowLeft') { e.preventDefault(); step(i, -1); }
              }}>
              {cat.label}
            </button>
          ))}
        </div>

        <div key={active.id} role="tabpanel" id="service-panel" aria-labelledby={`tab-${active.id}`} className="price-panel mt-6 grid gap-5 lg:grid-cols-[5fr_7fr] lg:items-start lg:gap-8">
          <figure className="zoom relative isolate flex h-52 flex-col justify-end rounded-2xl bg-forest p-5 sm:h-64 lg:sticky lg:top-24 lg:h-[28rem]">
            {active.photo.url && <img src={sized(active.photo.url, 900)} alt={active.photo.alt} loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover" />}
            <div className="price-shade absolute inset-0 -z-10" aria-hidden="true" />
            <figcaption>
              <h3 className="font-display text-3xl leading-tight text-cream">{active.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-cream/85">{active.blurb}</p>
            </figcaption>
          </figure>

          <ul className="rounded-2xl border border-gold-deep/20 bg-white/70 px-3 sm:px-6">
            {active.services.map((service) => (
              <li key={service.id} className="border-b border-gold-deep/15 last:border-0">
                <button type="button" className="group flex w-full gap-3 py-4 text-left sm:gap-4" aria-haspopup="dialog" onClick={() => setSelected(service)}>
                  <span className="zoom size-16 shrink-0 rounded-xl bg-forest/15 sm:size-20">
                    {service.photos[0] && <img src={sized(service.photos[0].url, 240)} alt="" loading="lazy" className="h-full w-full object-cover" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-lg leading-tight group-hover:text-gold-deep sm:text-xl">{service.name}</span>
                    <span className="mt-1 block text-sm text-ink/60">{[service.note, service.duration].filter(Boolean).join(' · ')}</span>
                    <span className="mt-2 flex flex-wrap items-center justify-between gap-2 text-gold-deep">
                      <Price price={priceFor(service, offers, today)} currency={salon} />
                      <span className="inline-flex items-center gap-1 text-xs font-semibold" aria-hidden="true">Details <NextIcon className="size-3" /></span>
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {selected && (
        <Modal key={selected.id} className="detail" label={selected.name} onClose={() => setSelected(null)}>
          <div className="overflow-y-auto p-4 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <h3 className="font-display text-3xl leading-tight sm:text-4xl">{selected.name}</h3>
              <button type="button" aria-label="Close details" className="grid size-11 shrink-0 place-items-center rounded-full border border-cream/25 hover:border-gold hover:text-gold" onClick={(e) => closeModal(e.currentTarget)}><CloseIcon /></button>
            </div>
            <div className="mt-4 grid gap-6 lg:grid-cols-2">
              <Carousel slides={selected.photos} label={`${selected.name} photos`} stageClass="h-64 sm:h-80" />
              <div>
                <p className="leading-relaxed text-cream/75">{selected.summary}</p>
                <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-gold-soft">
                  <Price price={priceFor(selected, offers, today)} currency={salon} large />
                  {selected.duration && <span className="text-sm text-cream/70">{selected.duration}</span>}
                </div>
                {selected.includes.length > 0 && (
                  <>
                    <h4 className="detail-heading">What is included</h4>
                    <ul className="mt-4 space-y-2">
                      {selected.includes.map((line) => (
                        <li key={line} className="flex gap-3 text-cream/80"><CheckIcon className="mt-1 size-4 shrink-0 text-gold" />{line}</li>
                      ))}
                    </ul>
                  </>
                )}
                {(selected.beforeVisit || salon.policies.length > 0) && (
                  <>
                    <h4 className="detail-heading">Before your visit</h4>
                    <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-cream/70">
                      {[selected.beforeVisit, ...salon.policies].filter(Boolean).map((line) => <li key={line}>{line}</li>)}
                    </ul>
                  </>
                )}
                <div className="mt-6 flex flex-wrap gap-3">
                  <button type="button" className="btn-gold flex-1" onClick={(e) => { closeModal(e.currentTarget); requestBooking(selected.name); }}>Book this service</button>
                  {salon.whatsapp && <a className="btn-line" target="_blank" rel="noopener" href={whatsappUrl(salon.whatsapp, `Hello ${salon.name}, I have a question about ${selected.name}.`)}>Ask us</a>}
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </section>
  );
}
