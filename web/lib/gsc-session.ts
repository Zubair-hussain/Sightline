import 'server-only';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

/**
 * The Google access token lives only in an encrypted, httpOnly cookie (AES-256-GCM, key from
 * SESSION_SECRET). It is online access, read-only, and expires within the hour. Nothing is stored
 * on the server.
 */
export const SESSION_COOKIE = 'sl_gsc';
export const STATE_COOKIE = 'sl_gsc_state';

const key = () => createHash('sha256').update(String(process.env.SESSION_SECRET)).digest();

export function seal(value: object): string {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', key(), iv);
  const enc = Buffer.concat([c.update(JSON.stringify(value), 'utf8'), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), enc]).toString('base64url');
}

export function open<T>(token: string | undefined): T | null {
  if (!token) return null;
  try {
    const b = Buffer.from(token, 'base64url');
    const d = createDecipheriv('aes-256-gcm', key(), b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28));
    return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8')) as T;
  } catch { return null; }
}

export function cookies(req: Request): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of (req.headers.get('cookie') ?? '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}

export function setCookie(name: string, value: string, maxAge: number): string {
  return `${name}=${value}; Path=/api/intelligence/gsc; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

export function configured(): boolean {
  const e = process.env;
  return !!(e.GOOGLE_OAUTH_CLIENT_ID && e.GOOGLE_OAUTH_CLIENT_SECRET && e.GOOGLE_OAUTH_REDIRECT_URI && e.SESSION_SECRET);
}

/** The signed-in user's access token, or null when missing or expired. */
export function tokenFrom(req: Request): string | null {
  const t = open<{ accessToken: string; expiresAt: number }>(cookies(req)[SESSION_COOKIE]);
  return t && t.expiresAt > Date.now() ? t.accessToken : null;
}
