import { describe, expect, it } from 'vitest';
import { applyDiscount, discountLabel, offerStatus, priceFor, todayIn } from '@/lib/pricing';
import { toPublic } from '@/lib/public-content';
import { contentSchema, type Offer } from '@/lib/schema';
import { seedContent } from '@/lib/seed-content';

const offer = (over: Partial<Offer> = {}): Offer => ({
  id: 'o1',
  title: 'Offer',
  description: '',
  poster: { url: '', alt: '' },
  discountType: 'percent',
  value: 20,
  serviceIds: ['s1'],
  startDate: '',
  endDate: '',
  active: true,
  showPopup: true,
  ...over,
});
const service = { id: 's1', priceMinor: 650_000 };
const today = '2026-12-26';

describe('discounts', () => {
  it('takes a percentage off', () => {
    expect(priceFor(service, [offer()], today)).toMatchObject({ finalMinor: 520_000, savedMinor: 130_000 });
  });
  it('takes a fixed amount off', () => {
    const result = priceFor(service, [offer({ discountType: 'fixed', value: 50_000 })], today);
    expect(result).toMatchObject({ finalMinor: 600_000, savedMinor: 50_000 });
    expect(discountLabel(result.offer!, { currencySymbol: 'Rs.' }, result.savedMinor)).toBe('Save Rs. 500');
  });
  it('never goes below zero', () => {
    expect(applyDiscount(10_000, { discountType: 'fixed', value: 99_999 })).toBe(0);
  });
  it('rounds to whole rupees', () => {
    expect(applyDiscount(99_900, { discountType: 'percent', value: 15 })).toBe(84_900);
  });
  it('ignores services that are not eligible', () => {
    expect(priceFor({ id: 'other', priceMinor: 100 }, [offer()], today).offer).toBeNull();
  });
  it('uses the single best offer and does not stack', () => {
    const offers = [offer({ value: 10 }), offer({ id: 'o2', discountType: 'fixed', value: 100_000 })];
    expect(priceFor(service, offers, today)).toMatchObject({ finalMinor: 550_000, offer: { id: 'o2' } });
  });
  it('keeps the first offer on a tie', () => {
    expect(priceFor(service, [offer(), offer({ id: 'o2' })], today).offer?.id).toBe('o1');
  });
  it('still names the offer when the price is unknown', () => {
    const offers = [offer({ discountType: 'fixed', value: 500 }), offer({ id: 'o2', value: 15 })];
    expect(priceFor({ id: 's1', priceMinor: null }, offers, today)).toMatchObject({ finalMinor: null, offer: { id: 'o2' } });
  });
});

describe('scheduling', () => {
  it('includes both the start and end dates', () => {
    const o = offer({ startDate: today, endDate: today });
    expect(offerStatus(o, today)).toBe('live');
    expect(offerStatus(o, '2026-12-25')).toBe('scheduled');
    expect(offerStatus(o, '2026-12-27')).toBe('ended');
    expect(offerStatus(offer({ active: false }), today)).toBe('off');
  });
  it('uses the salon time zone for today', () => {
    expect(todayIn('Asia/Colombo', new Date('2026-12-26T20:00:00Z'))).toBe('2026-12-27');
  });
});

describe('content', () => {
  it('has valid starting content', () => {
    expect(contentSchema.safeParse(seedContent).error?.issues).toBeUndefined();
  });
  it('keeps hidden items and future offers off the public site', () => {
    const draft = structuredClone(seedContent);
    draft.categories[0]!.hidden = true;
    draft.categories[1]!.services[0]!.hidden = true;
    draft.offers[0]!.startDate = '2027-01-01';
    const json = JSON.stringify(toPublic(draft, today));
    expect(json).not.toContain('Hair Straightening');
    expect(json).not.toContain('Deep cleanse and hydration');
    expect(json).not.toContain('Christmas couple pedicure');
    expect(json).not.toContain('christmas-keratin'); // its only service is hidden
  });
  it('rejects unsafe links and bad discounts', () => {
    const bad = structuredClone(seedContent);
    bad.salon.facebook = 'javascript:alert(1)';
    bad.offers[0]!.value = 150;
    const paths = contentSchema.safeParse(bad).error!.issues.map((i) => i.path.join('.'));
    expect(paths).toContain('salon.facebook');
    expect(paths).toContain('offers.0.value');
  });
});
