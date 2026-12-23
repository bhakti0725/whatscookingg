import 'server-only';
import { Pool, types } from 'pg';

// posted_at is a wall-clock time ("when did it go live for me?"), stored without a
// timezone. By default pg turns it into a Date using the server's timezone, which would
// shift every post by 5h30 for a user in India once the server runs in UTC. Keep the text.
const TIMESTAMP_WITHOUT_TIMEZONE = 1114;
types.setTypeParser(TIMESTAMP_WITHOUT_TIMEZONE, (value) => value.replace(' ', 'T'));

// Reuse one pool across hot reloads in development.
const globalForPg = globalThis as unknown as { pool?: Pool };

export function getPool(): Pool {
  if (!globalForPg.pool) {
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
    globalForPg.pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
    globalForPg.pool.on('error', (err) => console.error('Unexpected Postgres error', err));
  }
  return globalForPg.pool;
}

export const POST_COLUMNS =
  'id, format, caption_text, hashtags, posted_at, likes, comments, reach, results_logged';
