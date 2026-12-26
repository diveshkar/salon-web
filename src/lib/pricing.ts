// The only place discounts are worked out. The site, the offer poster and the admin preview all use it.
//
// Overlapping offers never stack. For each service the one offer that gives the guest the lowest
// price wins; a tie goes to the offer listed first. When a service has no price, amounts cannot be
// compared, so the largest percentage wins over any fixed amount, then the largest fixed amount.
import type { Offer, SiteContent } from './schema';

export interface Currency {
  currencySymbol: string;
}

export interface PriceResult {
  originalMinor: number | null;
  finalMinor: number | null;
  savedMinor: number;
  offer: Offer | null;
}

/** Today as YYYY-MM-DD in the salon's time zone. */
export function todayIn(timeZone: string, now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export type OfferStatus = 'live' | 'scheduled' | 'ended' | 'off';

/** Start and end dates are both inclusive. An empty date leaves that side open. */
export function offerStatus(offer: Offer, today: string): OfferStatus {
  if (!offer.active) return 'off';
  if (offer.endDate && today > offer.endDate) return 'ended';
  if (offer.startDate && today < offer.startDate) return 'scheduled';
  return 'live';
}

export function liveOffers(offers: Offer[], today: string): Offer[] {
  return offers.filter((o) => offerStatus(o, today) === 'live');
}

/** Discounted price, rounded to a whole currency unit and never below zero. */
export function applyDiscount(priceMinor: number, offer: Pick<Offer, 'discountType' | 'value'>): number {
  const raw =
    offer.discountType === 'percent' ? (priceMinor * (100 - offer.value)) / 100 : priceMinor - offer.value;
  const rounded = Math.round(raw / 100) * 100;
  return Math.min(priceMinor, Math.max(0, rounded));
}

export function priceFor(
  service: { id: string; priceMinor: number | null },
  offers: Offer[],
  today: string,
): PriceResult {
  const original = service.priceMinor;
  const eligible = liveOffers(offers, today).filter((o) => o.serviceIds.includes(service.id));
  const none: PriceResult = { originalMinor: original, finalMinor: original, savedMinor: 0, offer: null };
  if (eligible.length === 0) return none;

  if (original === null) {
    const rank = (o: Offer) => (o.discountType === 'percent' ? 1 : 0);
    const best = eligible.reduce((a, b) => (rank(b) > rank(a) || (rank(b) === rank(a) && b.value > a.value) ? b : a));
    return { ...none, offer: best };
  }

  let result = none;
  for (const offer of eligible) {
    const final = applyDiscount(original, offer);
    if (final < result.finalMinor!) {
      result = { originalMinor: original, finalMinor: final, savedMinor: original - final, offer };
    }
  }
  return result;
}

export function money(minor: number, { currencySymbol }: Currency): string {
  const amount = new Intl.NumberFormat('en-LK', {
    minimumFractionDigits: minor % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(minor / 100);
  return `${currencySymbol} ${amount}`;
}

/** "15% off" or "Save Rs. 500". For fixed discounts, pass the amount actually saved. */
export function discountLabel(
  offer: Pick<Offer, 'discountType' | 'value'>,
  currency: Currency,
  savedMinor?: number,
): string {
  if (offer.discountType === 'percent') return `${offer.value}% off`;
  return `Save ${money(savedMinor || offer.value, currency)}`;
}

export function allServices(content: Pick<SiteContent, 'categories'>) {
  return content.categories.flatMap((c) => c.services);
}
