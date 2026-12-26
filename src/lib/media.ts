import 'server-only';
import { withDb } from './db';

export async function saveMedia(key: string, type: string, data: ArrayBuffer): Promise<void> {
  await withDb((db) => db.query('INSERT INTO media (key, type, data) VALUES ($1, $2, $3)', [key, type, Buffer.from(data)]));
}

export async function readMedia(key: string): Promise<{ type: string; data: Uint8Array<ArrayBuffer> } | null> {
  return withDb(async (db) => {
    const { rows } = await db.query('SELECT type, data FROM media WHERE key = $1', [key]);
    return rows[0] ? { type: rows[0].type, data: new Uint8Array(rows[0].data) } : null;
  });
}
