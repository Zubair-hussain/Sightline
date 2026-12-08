/**
 * Hands a new subscriber to the owner's email sender app. That app builds and sends the weekly report and
 * puts its own one-click unsubscribe link in each email, so this backend never sends mail itself.
 */
export interface NewSubscriber { email: string; name: string; site: string }

export async function addSubscriber(
  env: { emailAppUrl: string; emailAppKey: string },
  who: NewSubscriber,
  fetcher: typeof fetch = fetch,
): Promise<void> {
  const res = await fetcher(`${env.emailAppUrl}/api/outreach/report-subscribers/`, {
    method: 'POST',
    headers: { authorization: `Bearer ${env.emailAppKey}`, 'content-type': 'application/json' },
    body: JSON.stringify({ email: who.email, name: who.name, site: who.site }),
    signal: AbortSignal.timeout(15000),
  });
  // 409 means the app already has this address; that is the outcome we wanted.
  if (!res.ok && res.status !== 409) throw new Error(`Email app returned ${res.status}`);
}
