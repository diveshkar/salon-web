// A local Postgres for development (PGlite), so no Docker or Neon account is needed.
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';

const db = await PGlite.create(process.env.LOCAL_DB_DIR ?? '.local-db');
const server = new PGLiteSocketServer({ db, port: 5433, host: '127.0.0.1', maxConnections: 20 });
await server.start();
console.log('Local database: postgres://postgres:postgres@127.0.0.1:5433/postgres');

process.on('SIGINT', async () => {
  await server.stop();
  await db.close();
  process.exit(0);
});
