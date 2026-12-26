import { discountLabel, money, type Currency, type PriceResult } from '@/lib/pricing';

/** Regular price, or the crossed-out price with the discounted one. Shared by every place a price shows. */
export function Price({ price, currency, large = false }: { price: PriceResult; currency: Currency; large?: boolean }) {
  const { originalMinor, finalMinor, savedMinor, offer } = price;
  const size = large ? 'text-3xl' : 'text-xl';
  const badge = offer && (
    <span className="rounded-full bg-gold px-2 py-0.5 font-sans text-xs font-semibold text-ink">{discountLabel(offer, currency, savedMinor)}</span>
  );

  if (originalMinor === null || finalMinor === null) {
    return (
      <span className="inline-flex flex-wrap items-center gap-2">
        <span className="font-display text-sm italic">Price on request</span>
        {badge}
      </span>
    );
  }
  if (!offer) return <span className={`font-display lining-nums ${size}`}>{money(originalMinor, currency)}</span>;
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
      <del className="font-display text-sm lining-nums opacity-60">
        <span className="sr-only">Regular price </span>
        {money(originalMinor, currency)}
      </del>
      <strong className={`font-display font-semibold lining-nums ${size}`}>
        <span className="sr-only">Offer price </span>
        {money(finalMinor, currency)}
      </strong>
      {badge}
    </span>
  );
}
