import type { Env } from './env.js';
import type { Db } from './db.js';
import { checkEmail, checkName, checkSite, escapeHtml } from './validate.js';
import { verifyTurnstile } from './turnstile.js';
import { signToken, verifyToken } from './jwt.js';
import { hashValue } from './hash.js';
import { confirmEmail, welcomeEmail } from './emails.js';
import { sendMail, type Message } from './mail.js';

export interface Deps {
  env: Env;
  db: Db;
  fetcher?: typeof fetch;
  now?: () => Date;
  /** Replaceable in tests. */
  send?: (msg: Message) => Promise<{ id: string }>;
}
export interface Out { status: number; body: unknown; headers?: Record<string, string> }

const DAY = 24 * 3600 * 1000;
const MAX_PER_IP_PER_DAY = 10;
const MAX_PER_EMAIL_PER_DAY = 3;

const mailer = (d: Deps) => d.send ?? ((m: Message) => sendMail(d.env, m, d.fetcher));
export const confirmLink = (env: Env, token: string) => `${env.publicUrl}/api/weekly/confirm?token=${encodeURIComponent(token)}`;
export const unsubscribeLink = (env: Env, token: string) => `${env.publicUrl}/api/weekly/unsubscribe?token=${encodeURIComponent(token)}`;

/** POST /api/weekly/subscribe */
export async function subscribe(input: { body: unknown; ip: string }, d: Deps): Promise<Out> {
  const b = (input.body && typeof input.body === 'object' ? input.body : {}) as Record<string, unknown>;
  const name = checkName(b.name); if (!name.ok) return { status: 400, body: { error: name.error } };
  const email = checkEmail(b.email); if (!email.ok) return { status: 400, body: { error: email.error } };
  const site = checkSite(b.site); if (!site.ok) return { status: 400, body: { error: site.error } };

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

  const sub = await d.db.upsertPending(email.value, name.value, site.value);
  // Same answer whether or not the address was already known, so the form cannot be used to find out who subscribes.
  const reply: Out = { status: 200, body: { ok: true, message: 'Check your inbox. We sent a link to confirm your email.' } };
  if (sub.status !== 'pending') return reply;

  const token = await signToken(d.env.jwtSecret, 'confirm', sub.id, '48h');
  const mail = confirmEmail({ name: sub.name, site: sub.site_url, link: confirmLink(d.env, token) });
  try { await mailer(d)({ to: sub.email, ...mail }); }
  catch { return { status: 502, body: { error: 'We could not send the confirmation email. Please try again in a few minutes.' } }; }
  return reply;
}

/** GET /api/weekly/confirm?token=… → where to send the visitor next. */
export async function confirm(token: string, d: Deps): Promise<Out> {
  const page = (s: string): Out => ({ status: 302, body: null, headers: { location: `${d.env.publicUrl}/weekly-report?status=${s}` } });
  const id = await verifyToken(d.env.jwtSecret, 'confirm', token);
  if (!id) return page('invalid');
  const sub = await d.db.activate(id);
  if (!sub) return page('invalid');
  try {
    const unsub = await signToken(d.env.jwtSecret, 'unsubscribe', sub.id, '730d');
    await mailer(d)({ to: sub.email, ...welcomeEmail({ name: sub.name, site: sub.site_url, unsubscribe: unsubscribeLink(d.env, unsub) }) });
  } catch { /* the subscription is active even if the welcome email fails */ }
  return page('confirmed');
}

/** GET shows a button (opening an email link must never change anything); POST does it. Both take the signed token. */
export function unsubscribePage(token: string, d: Deps): Out {
  const action = `${d.env.publicUrl}/api/weekly/unsubscribe?token=${encodeURIComponent(token)}`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Unsubscribe from weekly reports</title></head>
<body style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;max-width:480px;margin:15vh auto;padding:0 20px;text-align:center;color:#1d1d1f">
<h1 style="font-size:24px">Stop the weekly report?</h1><p style="color:#6e6e73">You will not get any more Sightline weekly emails.</p>
<form method="post" action="${escapeHtml(action)}"><button style="background:#0071e3;color:#fff;border:0;border-radius:980px;padding:12px 24px;font-size:16px;cursor:pointer">Unsubscribe</button></form></body></html>`;
  return { status: 200, body: html, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } };
}

export async function unsubscribe(token: string, d: Deps): Promise<Out> {
  const id = await verifyToken(d.env.jwtSecret, 'unsubscribe', token);
  const done = id ? await d.db.unsubscribe(id) : null;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Unsubscribed</title></head>
<body style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;max-width:480px;margin:15vh auto;padding:0 20px;text-align:center;color:#1d1d1f">
<h1 style="font-size:24px">${done ? 'You are unsubscribed' : 'This link is not valid'}</h1><p style="color:#6e6e73">${done ? 'No more weekly emails will be sent.' : 'It may have expired. Use the link in your latest email.'}</p></body></html>`;
  return { status: done ? 200 : 400, body: html, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } };
}
