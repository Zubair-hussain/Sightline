import type { Config } from '@netlify/functions';

/**
 * Runs every day at 07:00 UTC. A scheduled function may only run for 30 seconds, and audits take longer,
 * so it just starts the background function (up to 15 minutes), which sends the reports that are due.
 */
export default async (): Promise<void> => {
  const secret = process.env.WEEKLY_ORIGIN_SECRET;
  const base = process.env.URL;
  if (!secret || !base) { console.error('WEEKLY_ORIGIN_SECRET or URL is not set; skipping.'); return; }
  const res = await fetch(`${base}/.netlify/functions/send-weekly-background`, { method: 'POST', headers: { 'x-sightline-origin-key': secret } });
  console.log('Started the weekly send:', res.status);
};

export const config: Config = { schedule: '0 7 * * *' };
