// Creates the tables. Safe to run more than once.
// Usage: npm run db:setup   (reads DATABASE_URL from the environment or .env.local)
import { existsSync, readFileSync } from 'node:fs';
import pg from 'pg';

if (existsSync('.env.local')) process.loadEnvFile('.env.local');

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set');
  process.exit(1);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });

try {
  await client.connect();
  await client.query(readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8'));
  console.log('Schema is ready');
} catch (err) {
  console.error('Could not set up the database:', err.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
