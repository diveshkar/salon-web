import { readdirSync, readFileSync } from 'node:fs';
import pg from 'pg';
import './load-env.mjs';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('Set DATABASE_URL (see .env.example).');

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  await client.query('CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY)');
  const done = new Set((await client.query('SELECT name FROM schema_migrations')).rows.map((r) => r.name));
  for (const name of readdirSync('migrations').filter((f) => f.endsWith('.sql')).sort()) {
    if (done.has(name)) continue;
    await client.query('BEGIN');
    await client.query(readFileSync(`migrations/${name}`, 'utf8'));
    await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [name]);
    await client.query('COMMIT');
    console.log('applied', name);
  }
  console.log('database is up to date');
} finally {
  await client.end();
}
