import type { SiteContent } from './schema';
import { liveOffers, todayIn } from './pricing';

/** What visitors may see: hidden items and offers that are not running today are removed. */
export function toPublic(content: SiteContent, today = todayIn(content.salon.timezone)): SiteContent {
  const categories = content.categories
    .filter((c) => !c.hidden)
    .map((c) => ({ ...c, services: c.services.filter((s) => !s.hidden) }))
    .filter((c) => c.services.length > 0);
  const visible = new Set(categories.flatMap((c) => c.services.map((s) => s.id)));
  const offers = liveOffers(content.offers, today)
    .map((o) => ({ ...o, serviceIds: o.serviceIds.filter((id) => visible.has(id)) }))
    .filter((o) => o.serviceIds.length > 0);
  return { ...content, categories, offers };
}
