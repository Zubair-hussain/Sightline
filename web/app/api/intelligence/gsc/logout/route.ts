import { json } from '@/lib/server';
import { setCookie, SESSION_COOKIE } from '@/lib/gsc-session';

export const dynamic = 'force-dynamic';

export function POST(): Response {
  return new Response(JSON.stringify({ ok: true }), { headers: { 'content-type': 'application/json', 'set-cookie': setCookie(SESSION_COOKIE, '', 0), 'cache-control': 'no-store' } });
}
export const GET = () => json({ error: 'Use POST.' }, 405);
