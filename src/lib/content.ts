import 'server-only';
import { transaction, withDb } from './db';
import { seedContent } from './seed-content';
import { contentSchema, type SiteContent } from './schema';

export class ConflictError extends Error {}

type Stage = 'draft' | 'published';

async function read(stage: Stage) {
  return withDb(async (db) => {
    const { rows } = await db.query('SELECT data, version FROM site_content WHERE stage = $1', [stage]);
    return rows[0] as { data: unknown; version: number } | undefined;
  });
}

/** Before anything is published, the site shows the starting content from seed-content.ts. */
export async function getPublished(): Promise<SiteContent> {
  const row = await read('published');
  return row ? contentSchema.parse(row.data) : seedContent;
}

export async function getDraft() {
  const [draft, published] = await Promise.all([read('draft'), read('published')]);
  const live = published ? contentSchema.parse(published.data) : seedContent;
  const content = draft ? contentSchema.parse(draft.data) : live;
  return {
    content,
    version: draft?.version ?? 0,
    unpublished: JSON.stringify(content) !== JSON.stringify(live),
  };
}

/** Saves the draft. `version` must match what the editor loaded, so two tabs cannot overwrite each other. */
export async function saveDraft(content: SiteContent, version: number): Promise<number> {
  const data = JSON.stringify(content);
  return withDb(async (db) => {
    const result =
      version === 0
        ? await db.query(
            `INSERT INTO site_content (stage, data) VALUES ('draft', $1)
             ON CONFLICT (stage) DO NOTHING RETURNING version`,
            [data],
          )
        : await db.query(
            `UPDATE site_content SET data = $1, version = version + 1, updated_at = now()
             WHERE stage = 'draft' AND version = $2 RETURNING version`,
            [data, version],
          );
    if (!result.rows[0]) throw new ConflictError();
    return result.rows[0].version as number;
  });
}

export async function publishDraft(version: number): Promise<void> {
  await transaction(async (db) => {
    const { rows } = await db.query(
      `SELECT data FROM site_content WHERE stage = 'draft' AND version = $1 FOR UPDATE`,
      [version],
    );
    if (!rows[0]) throw new ConflictError();
    const data = JSON.stringify(contentSchema.parse(rows[0].data));
    await db.query(
      `INSERT INTO site_content (stage, data) VALUES ('published', $1)
       ON CONFLICT (stage) DO UPDATE SET data = $1, version = site_content.version + 1, updated_at = now()`,
      [data],
    );
    await db.query('INSERT INTO content_history (data) VALUES ($1)', [data]);
  });
}

export async function discardDraft(): Promise<void> {
  await withDb((db) => db.query(`DELETE FROM site_content WHERE stage = 'draft'`));
}
