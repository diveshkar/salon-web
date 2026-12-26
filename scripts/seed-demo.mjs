// Publishes the starting content with SAMPLE prices, durations and hours, for showing a client.
// The figures come from the earlier site, where they were marked as sample data.
// Usage: npm run db:seed-demo            (only into an empty database)
//        npm run db:seed-demo -- --force (replaces the draft and published content)
import pg from 'pg';
import './load-env.mjs';
import { contentSchema } from '../src/lib/schema.ts';
import { seedContent } from '../src/lib/seed-content.ts';

// service id: [price in rupees, or null for "on request", duration]
const SAMPLE = {
  'keratin-treatment': [21500, '2.5 to 3 hrs'],
  'hair-colouring': [8500, '1.5 to 3 hrs'],
  'hair-straightening': [14000, '3 hrs'],
  'ladies-hair-cutting-styling': [2800, '45 min'],
  'men-s-hair-cutting-styling': [1200, '30 min'],
  'hydra-facial': [7500, '60 min'],
  'deep-skincare-treatment': [5500, '45 min'],
  'body-waxing': [1000, '20 to 45 min'],
  'classic-manicure': [2000, '40 min'],
  'gel-polish': [3000, '50 min'],
  'signature-pedicure': [3500, '60 min'],
  'couple-pedicure': [6500, '75 min'],
  'groom-classic': [6500, '1 hr'],
  'groom-signature': [12500, '2 hrs'],
  'groom-royal': [22000, '3.5 hrs'],
  'event-makeup': [6000, '1 hr'],
  'party-hair-setting': [2500, '45 min'],
  'mini-tattoo': [3500, '45 min'],
  'medium-piece': [9000, '2 to 3 hrs'],
  'large-custom-design': [18000, 'By session'],
  'cover-up-consultation': [null, '20 min'],
};

const demo = structuredClone(seedContent);
demo.salon.demoNotice = 'Demo preview: prices, durations and opening hours are samples.';
demo.salon.hours = [
  { id: 'weekdays', day: 'Monday to Friday', time: '9.00 am to 8.00 pm' },
  { id: 'saturday', day: 'Saturday', time: '8.30 am to 9.00 pm' },
  { id: 'sunday', day: 'Sunday', time: '9.00 am to 6.00 pm' },
];
const unused = new Set(Object.keys(SAMPLE));
for (const service of demo.categories.flatMap((c) => c.services)) {
  const sample = SAMPLE[service.id];
  if (!sample) continue;
  unused.delete(service.id);
  service.priceMinor = sample[0] === null ? null : sample[0] * 100;
  service.duration = sample[1];
}
if (unused.size) throw new Error(`No service with id: ${[...unused].join(', ')}`);
const data = JSON.stringify(contentSchema.parse(demo));

if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL (see .env.example).');
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  const { rows } = await client.query('SELECT count(*)::int AS n FROM site_content');
  if (rows[0].n > 0 && !process.argv.includes('--force')) {
    console.log('The database already has content. Nothing changed. Add --force to replace it.');
  } else {
    await client.query('BEGIN');
    for (const stage of ['draft', 'published']) {
      await client.query(
        `INSERT INTO site_content (stage, data) VALUES ($1, $2)
         ON CONFLICT (stage) DO UPDATE SET data = $2, version = site_content.version + 1, updated_at = now()`,
        [stage, data],
      );
    }
    await client.query('INSERT INTO content_history (data) VALUES ($1)', [data]);
    await client.query('COMMIT');
    console.log('Demo content published.');
  }
} finally {
  await client.end();
}
