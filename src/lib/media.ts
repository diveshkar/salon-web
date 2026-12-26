import 'server-only';
import { getCloudflareContext } from '@opennextjs/cloudflare';

interface Bucket {
  put(key: string, value: ArrayBuffer, options?: { httpMetadata?: { contentType: string } }): Promise<unknown>;
  get(key: string): Promise<{ body: ReadableStream; httpEtag: string; httpMetadata?: { contentType?: string } } | null>;
}

export async function mediaBucket(): Promise<Bucket> {
  const { env } = await getCloudflareContext({ async: true });
  const bucket = (env as { MEDIA?: Bucket }).MEDIA;
  if (!bucket) throw new Error('The MEDIA R2 bucket is not bound. See wrangler.jsonc.');
  return bucket;
}
