import { gsc } from '@engine/intelligence';
import { json } from '@/lib/server';
import { configured, cookies, open, seal, setCookie, SESSION_COOKIE, STATE_COOKIE } from '@/lib/gsc-session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const back = (qs: string, extra: string[] = []) => {
  const h = new Headers({ location: `/tools/ranking-intelligence?${qs}`, 'cache-control': 'no-store' });
  for (const c of extra) h.append('set-cookie', c);
  return new Response(null, { status: 302, headers: h });
};

/** Google sends the user back here with ?code=…&state=…. The state must match the cookie set at login. */
export async function GET(req: Request): Promise<Response> {
  if (!configured()) return json({ error: 'Google Search Console is not set up on this server.' }, 503);
  const url = new URL(req.url);
  const expected = open<{ state: string }>(cookies(req)[STATE_COOKIE])?.state;
  const clear = setCookie(STATE_COOKIE, '', 0);
  if (url.searchParams.get('error')) return back('gsc=denied', [clear]);
  const code = url.searchParams.get('code');
  if (!code || !expected || url.searchParams.get('state') !== expected) return back('gsc=error', [clear]);
  try {
    const t = await gsc.exchangeCode(code, process.env.GOOGLE_OAUTH_CLIENT_ID!, process.env.GOOGLE_OAUTH_CLIENT_SECRET!, process.env.GOOGLE_OAUTH_REDIRECT_URI!);
    return back('gsc=connected', [clear, setCookie(SESSION_COOKIE, seal(t), 3300)]);
  } catch { return back('gsc=error', [clear]); }
}
