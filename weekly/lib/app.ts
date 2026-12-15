/**
 * Hands a new subscriber to the owner's email sender app. That app builds and sends the weekly report and
 * puts its own one-click unsubscribe link in each email, so this backend never sends mail itself.
 */
import { describe, type Schedule } from './schedule.js';

export interface NewSubscriber { email: string; name: string; site: string; when: Schedule }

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
  if (!res.ok && res.status !== 409) throw new Error(`Email app returned ${res.status}`);
}
