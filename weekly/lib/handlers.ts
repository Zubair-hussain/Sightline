import type { Env } from './env.js';
import type { Db } from './db.js';
import { checkEmail, checkName, checkSite } from './validate.js';
import { checkDay, checkTime, checkTimezone, describe } from './schedule.js';
import { verifyTurnstile } from './turnstile.js';
import { hashValue } from './hash.js';
import { addSubscriber, type NewSubscriber } from './app.js';

export interface Deps {
  env: Env;
  db: Db;
  fetcher?: typeof fetch;
  now?: () => Date;
  /** Replaceable in tests. */
  forward?: (who: NewSubscriber) => Promise<void>;
}
export interface Out { status: number; body: unknown; headers?: Record<string, string> }

const DAY = 24 * 3600 * 1000;
const MAX_PER_IP_PER_DAY = 10;
const MAX_PER_EMAIL_PER_DAY = 3;


/** POST /api/weekly/subscribe */
export async function subscribe(input: { body: unknown; ip: string }, d: Deps): Promise<Out> {
  const b = (input.body && typeof input.body === 'object' ? input.body : {}) as Record<string, unknown>;
  const name = checkName(b.name); if (!name.ok) return { status: 400, body: { error: name.error } };
  const email = checkEmail(b.email); if (!email.ok) return { status: 400, body: { error: email.error } };
  const site = checkSite(b.site); if (!site.ok) return { status: 400, body: { error: site.error } };
  const day = checkDay(b.day); if (!day.ok) return { status: 400, body: { error: day.error } };
  const time = checkTime(b.time); if (!time.ok) return { status: 400, body: { error: time.error } };
  const when = { day: day.value, hour: time.value, timezone: checkTimezone(b.timezone) };

  const human = await verifyTurnstile({ secret: d.env.turnstileSecret, token: b.turnstileToken, ip: input.ip, hostname: d.env.turnstileHostname }, d.fetcher);
  if (!human.ok) return { status: 400, body: { error: 'We could not confirm you are a person. Reload the page and try again.' } };

  const now = (d.now ?? (() => new Date()))();
  const ipHash = hashValue(d.env.jwtSecret, input.ip);
  const emailHash = hashValue(d.env.jwtSecret, email.value);
  const seen = await d.db.countAttempts(ipHash, emailHash, new Date(now.getTime() - DAY));
  if (seen.ip >= MAX_PER_IP_PER_DAY || seen.email >= MAX_PER_EMAIL_PER_DAY) {
    return { status: 429, body: { error: 'Too many sign-ups from here today. Try again tomorrow.' }, headers: { 'retry-after': '3600' } };
  }
  await d.db.recordAttempt(ipHash, emailHash);

  const sub = await d.db.upsertPending(email.value, name.value, site.value, when);
  try { await (d.forward ?? ((who) => addSubscriber(d.env, who, d.fetcher)))({ email: sub.email, name: sub.name, site: sub.site_url, when }); }
  catch (err) {
    // Shows up in the host's function log. The message holds a status only, never the address.
    console.error('weekly sign-up hand-off failed:', (err as Error).message);
    return { status: 502, body: { error: 'We could not add you to the weekly report. Please try again in a few minutes.' } };
  }
  await d.db.activate(sub.id);
  // Same answer whether or not the address was already known, so the form cannot be used to find out who subscribes.
  return { status: 200, body: { ok: true, message: `Almost done. Open the email from report@sightaud.com and press the confirm button, or no report is sent. Check your spam folder if you do not see it. You asked for ${describe(when)}. Already confirmed? Then there is nothing more to do.` } };
}
