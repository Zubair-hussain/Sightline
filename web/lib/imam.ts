/**
 * The "imam" lock: a keyed hash (HMAC-SHA256) that proves a request comes from Sightline itself.
 *
 * "imam" is only the name of the lock. The key is a long random secret in each host's settings; it is never sent,
 * never in this file and never the word "imam". Two things are made with it:
 *  - a signature on every server-to-server request, tied to its time, method, path, visitor address and body;
 *  - a pass (cookie) for browsers that opened one of our pages.
 *
 * Each server is deployed on its own, so this file is copied to deploy/cloudflare/src, web/lib, weekly/lib and
 * search-lab/lib. deploy/cloudflare/test/imam.test.ts fails when the copies differ.
 */
export const IMAM_HEADER = 'x-sightline-imam';
export const PASS_COOKIE = 'imam';
/** A signature is good for five minutes, which also covers small clock differences between hosts. */
const SIGNATURE_SECONDS = 300;
const PASS_SECONDS = 86_400;

export interface Signed { method: string; path: string; ip: string }

const text = new TextEncoder();
// Trimmed: a space or line break pasted after a secret on one host must not lock out the others.
const key = (secret: string) => crypto.subtle.importKey('raw', text.encode(secret.trim()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
const toHex = (buffer: ArrayBuffer) => Array.from(new Uint8Array(buffer), (x) => x.toString(16).padStart(2, '0')).join('');
const fromHex = (hex: string) => Uint8Array.from(hex.match(/../g) ?? [], (x) => parseInt(x, 16));
const seconds = (now: number) => Math.floor(now / 1000);

const sign = async (secret: string, message: string) => toHex(await crypto.subtle.sign('HMAC', await key(secret), text.encode(message)));
/** crypto.subtle.verify compares in constant time, so a guess learns nothing from how long the answer takes. */
const matches = async (secret: string, message: string, hex: string) => crypto.subtle.verify('HMAC', await key(secret), fromHex(hex), text.encode(message));

export async function bodyHash(body: Uint8Array | undefined): Promise<string> {
  return toHex(await crypto.subtle.digest('SHA-256', new Uint8Array(body ?? [])));
}

// The first word keeps the two uses apart: a pass can never be replayed as a signature.
const message = (r: Signed, at: string, hash: string) => ['request', at, r.method, r.path, r.ip, hash].join('\n');

/** The header value for one request: imam.<time>.<body hash>.<signature> */
export async function signRequest(secret: string, r: Signed & { body?: Uint8Array }, now = Date.now()): Promise<string> {
  const at = String(seconds(now));
  const hash = await bodyHash(r.body);
  return `imam.${at}.${hash}.${await sign(secret, message(r, at, hash))}`;
}

/** The body hash the sender signed, or null when the signature is missing, wrong or too old. Compare it with bodyHash() once the body is read. */
export async function checkRequest(secret: string | undefined, header: string | null, r: Signed, now = Date.now()): Promise<string | null> {
  const found = /^imam\.(\d{1,12})\.([0-9a-f]{64})\.([0-9a-f]{64})$/.exec(header ?? '');
  if (!secret || !found) return null;
  const [, at, hash, signature] = found;
  if (Math.abs(seconds(now) - Number(at)) > SIGNATURE_SECONDS) return null;
  return (await matches(secret, message(r, at, hash), signature)) ? hash : null;
}

/** The body hash inside a header that checkRequest has already accepted. */
export const signedBody = (header: string | null): string | null => header?.split('.')[2] ?? null;

/** A Set-Cookie value that marks a browser as having opened our page. Scripts cannot read it and other websites cannot send it. */
export async function passCookie(secret: string, now = Date.now()): Promise<string> {
  const until = String(seconds(now) + PASS_SECONDS);
  return `${PASS_COOKIE}=${until}.${await sign(secret, `pass\n${until}`)}; Path=/; Max-Age=${PASS_SECONDS}; HttpOnly; Secure; SameSite=Strict`;
}

export async function hasPass(secret: string, cookies: string | null, now = Date.now()): Promise<boolean> {
  const found = /(?:^|;\s*)imam=(\d{1,12})\.([0-9a-f]{64})(?:;|$)/.exec(cookies ?? '');
  return Boolean(found) && Number(found![1]) > seconds(now) && matches(secret, `pass\n${found![1]}`, found![2]);
}

/** True when a browser says one of our own pages made the request. Older browsers send no Sec-Fetch-Site, so Origin or Referer decides. */
export function fromOwnPage(headers: Headers, origin: string): boolean {
  const site = headers.get('sec-fetch-site');
  if (site) return site === 'same-origin';
  const from = headers.get('origin') ?? headers.get('referer');
  try { return Boolean(from) && new URL(from!).origin === origin; } catch { return false; }
}
