import { readEnv, type Env } from './env.js';
import { postgresDb, type Db } from './db.js';
import { sendMail, type Message } from './mail.js';
import { runAudit } from '../../src/engine/index';
import { installPublicGuard } from '../../src/engine/public-guard';
import type { Deps } from './handlers.js';
import type { RunDeps } from './weekly-run.js';

/** Builds the real dependencies once per function instance. Throws a clear message when a setting is missing. */
export function liveDeps(): Deps & { env: Env; db: Db } {
  const env = readEnv();
  return { env, db: postgresDb(env.databaseUrl), send: (m: Message) => sendMail(env, m) };
}

export function liveRunDeps(): RunDeps {
  const d = liveDeps();
  installPublicGuard(); // subscribers type their own address, so audits must never reach private networks
  return {
    env: d.env, db: d.db, send: d.send!,
    audit: (url) => runAudit({ url, modules: ['seo', 'links', 'website', 'security'], maxPages: 6, maxLinks: 60 }, null),
  };
}
