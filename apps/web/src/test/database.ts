import type { D1Database } from '@cloudflare/workers-types';

import { readFile, readdir } from 'node:fs/promises';

import { getPlatformProxy } from 'wrangler';

import { createDatabase } from '../server/db/client';

const migrationsDirectory = new URL('../../migrations/', import.meta.url);

/** Starts an in-memory D1 database with every migration applied. */
export async function createTestDatabase() {
  const platform = await getPlatformProxy<{ DB: D1Database }>({ persist: false });
  const files = (await readdir(migrationsDirectory)).filter((file) => file.endsWith('.sql')).sort();

  for (const file of files) {
    const migration = await readFile(new URL(file, migrationsDirectory), 'utf8');
    const statements = migration.split('--> statement-breakpoint').map((statement) => platform.env.DB.prepare(statement));

    await platform.env.DB.batch(statements);
  }

  return { database: createDatabase(platform.env.DB), dispose: () => platform.dispose() };
}
