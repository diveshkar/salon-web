import { readMedia } from '@/lib/media';

export async function GET(_request: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join('/');
  if (!/^uploads\/[a-f0-9-]{36}\.(jpg|png|webp)$/.test(key)) return new Response('Not found', { status: 404 });
  const file = await readMedia(key);
  if (!file) return new Response('Not found', { status: 404 });
  return new Response(file.data, {
    // Keys are random and never reused, so browsers can keep the file for good.
    headers: { 'Content-Type': file.type, 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
}
