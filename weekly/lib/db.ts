import { neon } from '@neondatabase/serverless';
import type { Schedule } from './schedule.js';

export interface Subscriber {
  id: string; email: string; name: string; site_url: string;
  status: 'pending' | 'active' | 'unsubscribed';
  last_sent_at: string | null; last_score: number | null; send_failures: number;
  send_day: number; send_hour: number; timezone: string;
}

/** Everything the feature reads or writes. The real one talks to Postgres; tests use an in-memory copy. */
export interface Db {
  countAttempts(ipHash: string, emailHash: string, since: Date): Promise<{ ip: number; email: number }>;
  recordAttempt(ipHash: string, emailHash: string): Promise<void>;
  upsertPending(email: string, name: string, site: string, when: Schedule): Promise<Subscriber>;
  get(id: string): Promise<Subscriber | null>;
  activate(id: string): Promise<Subscriber | null>;
  unsubscribe(id: string): Promise<Subscriber | null>;
  due(olderThan: Date, limit: number): Promise<Subscriber[]>;
  recordReport(id: string, score: number | null, fails: number, warns: number): Promise<void>;
  recordFailure(id: string): Promise<void>;
  /** Removes attempts older than the cutoff so the table stays small. */
  prune(before: Date): Promise<void>;
}

const COLS = 'id, email, name, site_url, status, last_sent_at, last_score, send_failures, send_day, send_hour, timezone';

export function postgresDb(url: string): Db {
  const sql = neon(url);
  const rows = async <T>(q: string, params: unknown[] = []) => (await sql.query(q, params)) as T[];
  return {
    async countAttempts(ipHash, emailHash, since) {
      const [r] = await rows<{ ip: string; email: string }>(
        `SELECT count(*) FILTER (WHERE ip_hash = $1) AS ip, count(*) FILTER (WHERE email_hash = $2) AS email
         FROM signup_attempts WHERE created_at >= $3 AND (ip_hash = $1 OR email_hash = $2)`, [ipHash, emailHash, since.toISOString()]);
      return { ip: Number(r?.ip ?? 0), email: Number(r?.email ?? 0) };
    },
    async recordAttempt(ipHash, emailHash) {
      await rows('INSERT INTO signup_attempts (ip_hash, email_hash) VALUES ($1, $2)', [ipHash, emailHash]);
    },
    async upsertPending(email, name, site, when) {
      // A returning unsubscribed person goes back to pending: they must confirm again. Active stays active.
      const [row] = await rows<Subscriber>(
        `INSERT INTO subscribers (email, name, site_url, send_day, send_hour, timezone) VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (lower(email), site_url) DO UPDATE
           SET name = EXCLUDED.name, send_day = EXCLUDED.send_day, send_hour = EXCLUDED.send_hour, timezone = EXCLUDED.timezone,
               status = CASE WHEN subscribers.status = 'unsubscribed' THEN 'pending' ELSE subscribers.status END
         RETURNING ${COLS}`, [email, name, site, when.day, when.hour, when.timezone]);
      return row;
    },
    async get(id) { return (await rows<Subscriber>(`SELECT ${COLS} FROM subscribers WHERE id = $1`, [id]))[0] ?? null; },
    async activate(id) {
      return (await rows<Subscriber>(
        `UPDATE subscribers SET status = 'active', confirmed_at = COALESCE(confirmed_at, now()), unsubscribed_at = NULL
         WHERE id = $1 RETURNING ${COLS}`, [id]))[0] ?? null;
    },
    async unsubscribe(id) {
      return (await rows<Subscriber>(
        `UPDATE subscribers SET status = 'unsubscribed', unsubscribed_at = now() WHERE id = $1 RETURNING ${COLS}`, [id]))[0] ?? null;
    },
    async due(olderThan, limit) {
      return rows<Subscriber>(
        `SELECT ${COLS} FROM subscribers
         WHERE status = 'active' AND send_failures < 5 AND (last_sent_at IS NULL OR last_sent_at < $1)
         ORDER BY last_sent_at NULLS FIRST LIMIT $2`, [olderThan.toISOString(), limit]);
    },
    async recordReport(id, score, fails, warns) {
      await rows('UPDATE subscribers SET last_sent_at = now(), last_score = $2, send_failures = 0 WHERE id = $1', [id, score]);
      await rows('INSERT INTO report_history (subscriber_id, score, fails, warns) VALUES ($1, $2, $3, $4)', [id, score, fails, warns]);
    },
    async recordFailure(id) { await rows('UPDATE subscribers SET send_failures = send_failures + 1 WHERE id = $1', [id]); },
    async prune(before) { await rows('DELETE FROM signup_attempts WHERE created_at < $1', [before.toISOString()]); },
  };
}
