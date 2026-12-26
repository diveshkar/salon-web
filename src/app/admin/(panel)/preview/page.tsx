import type { Metadata } from 'next';
import { Landing } from '@/components/site/Landing';
import { requireAdmin } from '@/lib/auth';
import { getDraft } from '@/lib/content';
import { todayIn } from '@/lib/pricing';
import { toPublic } from '@/lib/public-content';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Draft preview', robots: { index: false } };

export default async function PreviewPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  await requireAdmin();
  const { content } = await getDraft();
  const { date } = await searchParams;
  const today = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : todayIn(content.salon.timezone);
  return (
    <>
      <form className="fixed bottom-3 left-3 z-[60] flex flex-wrap items-center gap-2 rounded-lg bg-gold px-3 py-2 text-sm font-semibold text-ink shadow-xl">
        <span>Draft preview</span>
        <label className="flex items-center gap-1">as on <input type="date" name="date" defaultValue={today} className="rounded bg-cream px-2 py-1" /></label>
        <button type="submit" className="rounded bg-ink px-3 py-1 text-cream">Show</button>
        <a href="/admin" className="underline">Back</a>
      </form>
      <Landing content={toPublic(content, today)} today={today} preview />
    </>
  );
}
