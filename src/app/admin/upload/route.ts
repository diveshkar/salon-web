import { isAdmin } from '@/lib/auth';
import { MAX_IMAGE_BYTES, sniffImage } from '@/lib/images';
import { mediaBucket } from '@/lib/media';

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  // Browsers always send Origin on a POST; anything from another site is refused.
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (!origin || new URL(origin).host !== host) return fail('Cross-site requests are not allowed.', 403);
  if (!(await isAdmin())) return fail('Please sign in again.', 401);
  if (Number(request.headers.get('content-length') ?? 0) > MAX_IMAGE_BYTES + 100_000) return fail('Images can be up to 5 MB.', 413);

  const file = (await request.formData()).get('file');
  if (!(file instanceof File)) return fail('No file received.', 400);
  if (file.size > MAX_IMAGE_BYTES) return fail('Images can be up to 5 MB.', 413);
  const bytes = await file.arrayBuffer();
  const kind = sniffImage(new Uint8Array(bytes.slice(0, 16)));
  if (!kind) return fail('Use a JPG, PNG or WebP image.', 415);

  const key = `uploads/${crypto.randomUUID()}.${kind.ext}`;
  await (await mediaBucket()).put(key, bytes, { httpMetadata: { contentType: kind.type } });
  return Response.json({ url: `/media/${key}` });
}
