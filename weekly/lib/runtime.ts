import { readEnv, type Env } from './env.js';
import { postgresDb, type Db } from './db.js';
import type { Deps } from './handlers.js';

/** Builds the real dependencies once per function instance. Throws a clear message when a setting is missing. */
export function liveDeps(): Deps & { env: Env; db: Db } {
  const env = readEnv();
  return { env, db: postgresDb(env.databaseUrl) };
}
