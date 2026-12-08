import type { Db, Subscriber } from './db.js';
import type { Env } from './env.js';
import { buildReport } from './report-email.js';
import { signToken } from './jwt.js';
import { unsubscribeLink } from './handlers.js';
import type { Message } from './mail.js';

export interface RunDeps {
  env: Env; db: Db;
  audit: (url: string) => Promise<SL.Report>;
  send: (msg: Message) => Promise<{ id: string }>;
  now?: () => Date;
}
export interface RunSummary { due: number; sent: number; failed: number }

const SEVEN_DAYS_MINUS = 6.5 * 24 * 3600 * 1000; // a little under a week so a run that fires late does not skip a week

/** Audits and emails every active subscriber who has not had a report for about a week, up to `limit` per run. */
export async function runWeekly(d: RunDeps, limit = 20): Promise<RunSummary> {
  const now = (d.now ?? (() => new Date()))();
  await d.db.prune(new Date(now.getTime() - 3 * 24 * 3600 * 1000)).catch(() => undefined);
  const due: Subscriber[] = await d.db.due(new Date(now.getTime() - SEVEN_DAYS_MINUS), limit);
  let sent = 0, failed = 0;
  for (const sub of due) {
    try {
      const report = await d.audit(sub.site_url);
      const unsub = await signToken(d.env.jwtSecret, 'unsubscribe', sub.id, '730d');
      const built = buildReport({
        name: sub.name, site: sub.site_url, report, previousScore: sub.last_score,
        auditLink: `${d.env.publicUrl}/app?url=${encodeURIComponent(sub.site_url)}`, unsubscribe: unsubscribeLink(d.env, unsub),
      });
      await d.send({
        to: sub.email, subject: built.subject, html: built.html, text: built.text,
        headers: { 'List-Unsubscribe': `<${unsubscribeLink(d.env, unsub)}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
      });
      await d.db.recordReport(sub.id, built.score, built.fails, built.warns);
      sent++;
    } catch {
      failed++;
      await d.db.recordFailure(sub.id).catch(() => undefined);
    }
  }
  return { due: due.length, sent, failed };
}
