import type { Metadata } from 'next';
import { Editor } from '@/components/admin/Editor';
import { requireAdmin } from '@/lib/auth';
import { getDraft } from '@/lib/content';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Salon admin', robots: { index: false } };

export default async function AdminPage() {
  await requireAdmin();
  const draft = await getDraft();
  return <Editor initial={draft.content} initialVersion={draft.version} initialUnpublished={draft.unpublished} />;
}
