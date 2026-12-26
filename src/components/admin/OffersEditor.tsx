'use client';

import type { Offer, SiteContent } from '@/lib/schema';
import { allServices, discountLabel, offerStatus, priceFor, todayIn } from '@/lib/pricing';
import { Price } from '@/components/site/Price';
import type { Update } from './DetailsSections';
import { Check, ImageField, Money, RowControls, Text, move, newId, useError } from './fields';

const STATUS = { live: 'Live now', scheduled: 'Scheduled', ended: 'Ended', off: 'Switched off' };

export function OffersEditor({ content, update }: { content: SiteContent; update: Update }) {
  const today = todayIn(content.salon.timezone);
  return (
    <>
      <p className="text-sm text-cream/65">
        Offers never add up. When two cover the same service, the guest gets the one with the lower price. Start and end dates both count, using the salon time zone.
      </p>
      {content.offers.map((offer, i) => (
        <OfferCard key={offer.id} offer={offer} index={i} content={content} update={update} today={today} />
      ))}
      <button type="button" className="admin-btn" onClick={() => update((d) => {
        d.offers.push({ id: newId('offer'), title: 'New offer', description: '', poster: { url: '', alt: '' }, discountType: 'percent', value: 10, serviceIds: [], startDate: '', endDate: '', active: false, showPopup: true });
      })}>Add offer</button>
    </>
  );
}

function OfferCard({ offer, index: i, content, update, today }: { offer: Offer; index: number; content: SiteContent; update: Update; today: string }) {
  const set = (change: (o: Offer) => void) => update((d) => { change(d.offers[i]!); });
  const path = ['offers', i];
  const valueError = useError([...path, 'value']);
  const servicesError = useError([...path, 'serviceIds']);
  const eligible = allServices(content).filter((s) => offer.serviceIds.includes(s.id));
  const tooBig = offer.discountType === 'fixed' && eligible.filter((s) => s.priceMinor !== null && s.priceMinor < offer.value);

  return (
    <div className="admin-card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="admin-title">{offer.title || 'Offer'} <span className="font-sans text-xs text-gold">{STATUS[offerStatus(offer, today)]}</span></h2>
        <RowControls index={i} count={content.offers.length} name={offer.title} onMove={(by) => update((d) => { d.offers = move(d.offers, i, by); })} onRemove={() => update((d) => { d.offers.splice(i, 1); })} />
      </div>
      <div className="flex flex-wrap gap-6">
        <Check label="Active" value={offer.active} onChange={(v) => set((o) => { o.active = v; })} />
        <Check label="Show in the opening popup" value={offer.showPopup} onChange={(v) => set((o) => { o.showPopup = v; })} />
      </div>
      <Text label="Title" path={[...path, 'title']} value={offer.title} onChange={(v) => set((o) => { o.title = v; })} />
      <Text label="Description" path={[...path, 'description']} value={offer.description} onChange={(v) => set((o) => { o.description = v; })} />
      <div className="grid gap-4 md:grid-cols-2">
        <label className="field">
          <span>Discount type</span>
          <select value={offer.discountType} onChange={(e) => set((o) => { o.discountType = e.target.value as Offer['discountType']; o.value = o.discountType === 'percent' ? 10 : 10_000; })}>
            <option value="percent">Percentage</option>
            <option value="fixed">Fixed amount</option>
          </select>
        </label>
        {offer.discountType === 'percent' ? (
          <label className="field">
            <span>Percent off</span>
            <input type="number" min={1} max={100} step={1} value={offer.value || ''} aria-invalid={Boolean(valueError)} onChange={(e) => set((o) => { o.value = Math.round(Number(e.target.value)); })} />
            {valueError && <em role="alert">{valueError}</em>}
          </label>
        ) : (
          <Money label={`Amount off (${content.salon.currencySymbol})`} path={[...path, 'value']} value={offer.value || null} onChange={(v) => set((o) => { o.value = v ?? 0; })} />
        )}
        <Text label="Start date (optional)" type="date" path={[...path, 'startDate']} value={offer.startDate} onChange={(v) => set((o) => { o.startDate = v; })} />
        <Text label="End date (optional)" type="date" path={[...path, 'endDate']} value={offer.endDate} onChange={(v) => set((o) => { o.endDate = v; })} />
      </div>
      {tooBig && tooBig.length > 0 && <p role="alert" className="text-sm text-amber-300">The discount is more than the price of {tooBig.map((s) => s.name).join(', ')}. It will show as free.</p>}

      <fieldset>
        <legend className="admin-title">Eligible services</legend>
        {servicesError && <p role="alert" className="text-sm text-rose-300">{servicesError}</p>}
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          {content.categories.map((cat) => (
            <div key={cat.id} className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-gold">{cat.label}</p>
              {cat.services.map((s) => (
                <Check key={s.id} label={s.name} value={offer.serviceIds.includes(s.id)}
                  onChange={(v) => set((o) => { o.serviceIds = v ? [...o.serviceIds, s.id] : o.serviceIds.filter((id) => id !== s.id); })} />
              ))}
            </div>
          ))}
        </div>
      </fieldset>

      <ImageField label="Poster" path={[...path, 'poster']} value={offer.poster} onChange={(v) => set((o) => { o.poster = v; })} />

      {eligible.length > 0 && (
        <div className="rounded-lg bg-cream p-4 text-ink">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-gold-deep">How prices will look while this offer is running</p>
          <ul className="mt-2 space-y-2">
            {eligible.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3">
                <span>{s.name} <span className="text-xs text-ink/60">({discountLabel(offer, content.salon)})</span></span>
                {/* Evaluated as if this offer were live, alongside the others running on its first day. */}
                <Price currency={content.salon} price={priceFor(s, content.offers.map((o) => (o.id === offer.id ? { ...o, active: true } : o)), offer.startDate > today ? offer.startDate : offer.endDate && offer.endDate < today ? offer.endDate : today)} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
