import 'server-only';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { Client } from 'pg';

async function connectionString(): Promise<string> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const hyperdrive = (env as { HYPERDRIVE?: { connectionString: string } }).HYPERDRIVE;
    if (hyperdrive) return hyperdrive.connectionString;
  } catch {
    // Not running on Cloudflare (for example `next start`).
  }
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set');
  return url;
}

/** One connection per unit of work: Workers cannot share sockets between requests. */
export async function withDb<T>(work: (client: Client) => Promise<T>): Promise<T> {
  const client = new Client({ connectionString: await connectionString(), connectionTimeoutMillis: 10_000 });
  await client.connect();
  try {
    return await work(client);
  } finally {
    await client.end();
  }
}

export async function transaction<T>(work: (client: Client) => Promise<T>): Promise<T> {
  return withDb(async (client) => {
    await client.query('BEGIN');
    try {
      const result = await work(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    }
  });
}
