/** Cloudflare Turnstile: proves a person, not a script, submitted the form. Checked on the server, never trusted from the browser. */
const VERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export interface TurnstileResult { ok: boolean; reason?: string }

export async function verifyTurnstile(
  opts: { secret: string; token: unknown; ip?: string; hostname: string },
  fetcher: typeof fetch = fetch,
): Promise<TurnstileResult> {
  if (typeof opts.token !== 'string' || !opts.token || opts.token.length > 2048) return { ok: false, reason: 'missing-token' };
  const body = new URLSearchParams({ secret: opts.secret, response: opts.token });
  if (opts.ip) body.set('remoteip', opts.ip);
  let res: Response;
  try { res = await fetcher(VERIFY, { method: 'POST', body, signal: AbortSignal.timeout(8000) }); }
  catch { return { ok: false, reason: 'unreachable' }; }
  if (!res.ok) return { ok: false, reason: `http-${res.status}` };
  const data = (await res.json().catch(() => null)) as { success?: boolean; hostname?: string; 'error-codes'?: string[] } | null;
  if (!data?.success) return { ok: false, reason: data?.['error-codes']?.[0] || 'failed' };
  // A token minted for another site must not work here.
  if (data.hostname && data.hostname !== opts.hostname && opts.hostname !== '*') return { ok: false, reason: 'wrong-hostname' };
  return { ok: true };
}
