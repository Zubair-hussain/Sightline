/**
 * Hands a new subscriber to the owner's email sender app. That app builds and sends the weekly report and
 * puts its own one-click unsubscribe link in each email, so this backend never sends mail itself.
 *
 * The app emails a confirmation link first and sends no report until the person clicks it.
 */
import { describe, type Schedule } from './schedule.js';

export interface NewSubscriber { email: string; name: string; site: string; when: Schedule }

/** What the app says about the confirmation email when none is coming, so the sign-up can never work. */
const NOT_SENT = new Set(['dry-run', 'failed', 'no-public-address']);

export async function addSubscriber(
  env: { emailAppUrl: string; emailAppKey: string },
  who: NewSubscriber,
  fetcher: typeof fetch = fetch,
): Promise<void> {
  const res = await fetcher(`${env.emailAppUrl}/api/outreach/report-subscribers/`, {
    method: 'POST',
    headers: { authorization: `Bearer ${env.emailAppKey}`, 'content-type': 'application/json' },
    // send_day (0 = Sunday) and send_hour (0-23, in `timezone`) tell the app when to send, so the report
    // arrives on the weekday the person asked for and nowhere else.
    body: JSON.stringify({
      email: who.email, name: who.name, site: who.site,
      send_day: who.when.day, send_hour: who.when.hour, timezone: who.when.timezone, send_at: describe(who.when),
    }),
    signal: AbortSignal.timeout(15000),
  });
  // 409 means the app already has this address; that is the outcome we wanted.
  if (res.status === 409) return;
  if (!res.ok) throw new Error(`Email app returned ${res.status}`);
  // The app answers 2xx even when it could not send the confirmation email. Without that email nobody can confirm.
  const { confirmation } = (await res.json().catch(() => ({}))) as { confirmation?: unknown };
  if (typeof confirmation === 'string' && NOT_SENT.has(confirmation)) throw new Error(`Email app sent no confirmation: ${confirmation}`);
}
