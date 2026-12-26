import { Landing } from '@/components/site/Landing';
import { getPublished } from '@/lib/content';
import { todayIn } from '@/lib/pricing';
import { toPublic } from '@/lib/public-content';

// Offer dates and newly published changes must show without a rebuild.
export const dynamic = 'force-dynamic';

export default async function Home() {
  const content = await getPublished();
  const today = todayIn(content.salon.timezone);
  return <Landing content={toPublic(content, today)} today={today} />;
}
