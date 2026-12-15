import type { Db, Subscriber } from '../lib/db.js';
import type { Env } from '../lib/env.js';
import type { NewSubscriber } from '../lib/app.js';

export const env: Env = {
  databaseUrl: 'postgres://unused', jwtSecret: 'x'.repeat(48), turnstileSecret: 'ts-secret', turnstileHostname: 'sightaud.com',
  emailAppUrl: 'https://mail.example', emailAppKey: 'app-key', publicUrl: 'https://sightaud.com', originSecret: 'origin-secret',
};

/** An in-memory stand-in for Postgres with the same behaviour the SQL has. */
export function memoryDb(): Db & { subs: Map<string, Subscriber & { key: string }>; attempts: { ip: string; email: string; at: Date }[]; history: unknown[] } {
  const subs = new Map<string, Subscriber & { key: string }>();
  const attempts: { ip: string; email: string; at: Date }[] = [];
  const history: unknown[] = [];
  let n = 0;
  const id = () => `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`;
  return {
    subs, attempts, history,
    async countAttempts(ip, email, since) {
      const rows = attempts.filter((a) => a.at >= since);
      return { ip: rows.filter((a) => a.ip === ip).length, email: rows.filter((a) => a.email === email).length };
    },
    async recordAttempt(ip, email) { attempts.push({ ip, email, at: new Date() }); },
    async upsertPending(email, name, site, when) {
      const key = `${email.toLowerCase()}|${site}`;
      const found = [...subs.values()].find((s) => s.key === key);
      if (found) { found.name = name; found.send_day = when.day; found.send_hour = when.hour; found.timezone = when.timezone; if (found.status === 'unsubscribed') found.status = 'pending'; return found; }
      const row = { id: id(), email, name, site_url: site, status: 'pending' as const, last_sent_at: null, last_score: null, send_failures: 0, send_day: when.day, send_hour: when.hour, timezone: when.timezone, key };
      subs.set(row.id, row);
      return row;
    },
    async get(i) { return subs.get(i) ?? null; },
    async activate(i) { const s = subs.get(i); if (!s) return null; s.status = 'active'; return s; },
    async unsubscribe(i) { const s = subs.get(i); if (!s) return null; s.status = 'unsubscribed'; return s; },
    async due(before, limit) {
      return [...subs.values()].filter((s) => s.status === 'active' && s.send_failures < 5 && (!s.last_sent_at || new Date(s.last_sent_at) < before)).slice(0, limit);
    },
    async recordReport(i, score, fails, warns) { const s = subs.get(i)!; s.last_sent_at = new Date().toISOString(); s.last_score = score; s.send_failures = 0; history.push({ i, score, fails, warns }); },
    async recordFailure(i) { subs.get(i)!.send_failures++; },
    async prune() { /* nothing to prune in memory */ },
  };
}

/** Stands in for the email sender app: records who was handed over. */
export const outbox = (fail = false) => { const sent: NewSubscriber[] = []; return { sent, forward: async (w: NewSubscriber) => { if (fail) throw new Error('down'); sent.push(w); } }; };

/** A fetch that answers Turnstile's verify endpoint. */
export const turnstileFetch = (success: boolean, hostname = 'sightaud.com'): typeof fetch =>
  (async () => new Response(JSON.stringify({ success, hostname, 'error-codes': success ? [] : ['invalid-input-response'] }))) as typeof fetch;
