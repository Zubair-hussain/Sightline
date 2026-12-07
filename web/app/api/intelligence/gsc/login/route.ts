import { randomBytes } from 'node:crypto';
import { gsc } from '@engine/intelligence';
import { json } from '@/lib/server';
import { configured, seal, setCookie, STATE_COOKIE } from '@/lib/gsc-session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Starts the Google sign-in (read-only Search Console access). */
export function GET(): Response {
  if (!configured()) return json({ error: 'Google Search Console is not set up on this server.' }, 503);
  const state = randomBytes(16).toString('hex');
  return new Response(null, {
    status: 302,
    headers: {
      location: gsc.authUrl(process.env.GOOGLE_OAUTH_CLIENT_ID!, process.env.GOOGLE_OAUTH_REDIRECT_URI!, state),
      'set-cookie': setCookie(STATE_COOKIE, seal({ state }), 600),
      'cache-control': 'no-store',
    },
  });
}
