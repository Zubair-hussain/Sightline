/**
 * Google Indexing API and Search Console sitemaps, called straight from the visitor's browser.
 * The service account key is used to sign a short-lived request here and is never sent anywhere:
 * Google receives the signature, and Sightline's servers receive nothing.
 */
export const SCOPES = {
  indexing: 'https://www.googleapis.com/auth/indexing',
  sitemap: 'https://www.googleapis.com/auth/webmasters',
} as const;
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
/** Google's default number of publish requests per project per day. */
export const DAILY_LIMIT = 200;

export type Fetch = typeof fetch;
export interface Signer { email: string; key: CryptoKey }

const bytes = (s: string) => new TextEncoder().encode(s);
const b64url = (data: Uint8Array) => btoa(Array.from(data, (b) => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/** Reads a service account JSON file into a signing key that cannot be exported again. */
export async function readKey(text: string): Promise<Signer> {
  let raw: { type?: unknown; client_email?: unknown; private_key?: unknown };
  try { raw = JSON.parse(text); } catch { throw new Error('This file is not valid JSON. Choose the key file you downloaded from Google Cloud.'); }
  if (raw?.type !== 'service_account' || typeof raw.client_email !== 'string' || typeof raw.private_key !== 'string') {
    throw new Error('This is not a service account key. It needs "type": "service_account", a client_email and a private_key.');
  }
  try {
    const der = Uint8Array.from(atob(raw.private_key.replace(/-----[^-]+-----|\s/g, '')), (c) => c.charCodeAt(0));
    const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
    return { email: raw.client_email, key };
  } catch { throw new Error('The private key in this file could not be read. Download a new key from Google Cloud.'); }
}

export async function signedRequest(signer: Signer, scope: string, now = Date.now()): Promise<string> {
  const iat = Math.floor(now / 1000);
  const head = b64url(bytes(JSON.stringify({ alg: 'RS256', typ: 'JWT' })));
  const claims = b64url(bytes(JSON.stringify({ iss: signer.email, scope, aud: TOKEN_URL, iat, exp: iat + 3600 })));
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', signer.key, bytes(`${head}.${claims}`));
  return `${head}.${claims}.${b64url(new Uint8Array(sig))}`;
}

/** Google's own message, plus what to do about the usual causes. */
async function reason(res: Response): Promise<string> {
  const j = await res.json().catch(() => null) as { error?: string | { message?: string }; error_description?: string } | null;
  const said = (typeof j?.error === 'object' ? j.error?.message : j?.error_description || j?.error) || `Google answered ${res.status}`;
  if (/has not been used|is disabled/i.test(said)) return `${said} Turn the API on in Google Cloud, wait a few minutes and try again.`;
  if (res.status === 403) return `${said} Add the service account email as an owner of this site in Search Console.`;
  if (res.status === 429) return `${said} The daily limit is used up. It resets at midnight Pacific Time.`;
  return said;
}

export async function getToken(signer: Signer, scope: string, f: Fetch = fetch): Promise<string> {
  const body = new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: await signedRequest(signer, scope) });
  const res = await f(TOKEN_URL, { method: 'POST', body });
  if (!res.ok) throw new Error(`Google did not accept the key: ${await reason(res)}`);
  return ((await res.json()) as { access_token: string }).access_token;
}

/** One address per line. Returns unique http(s) addresses, and the lines that are not addresses. */
export function parseUrls(text: string): { urls: string[]; bad: string[] } {
  const urls = new Set<string>(); const bad: string[] = [];
  for (const line of text.split('\n').map((l) => l.trim()).filter(Boolean)) {
    try {
      const u = new URL(line);
      if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.')) throw new Error();
      u.hash = ''; urls.add(u.href);
    } catch { bad.push(line); }
  }
  return { urls: [...urls], bad };
}

export async function requestIndexing(token: string, url: string, f: Fetch = fetch): Promise<void> {
  const res = await f('https://indexing.googleapis.com/v3/urlNotifications:publish', {
    method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify({ url, type: 'URL_UPDATED' }),
  });
  if (!res.ok) throw new Error(await reason(res));
}

/** The Search Console property that covers a URL: the longest matching URL prefix, else the closest domain property. */
export function propertyFor(url: string, sites: string[]): string | undefined {
  const host = new URL(url).hostname;
  const longest = (list: string[]) => list.sort((a, b) => b.length - a.length)[0];
  return longest(sites.filter((s) => /^https?:/.test(s) && url.startsWith(s)))
    ?? longest(sites.filter((s) => s.startsWith('sc-domain:') && (host === s.slice(10) || host.endsWith(`.${s.slice(10)}`))));
}

/** Submits a sitemap and returns the Search Console property it was filed under. */
export async function submitSitemap(token: string, sitemap: string, f: Fetch = fetch): Promise<string> {
  const base = 'https://www.googleapis.com/webmasters/v3/sites';
  const headers = { authorization: `Bearer ${token}` };
  const list = await f(base, { headers });
  if (!list.ok) throw new Error(await reason(list));
  const { siteEntry = [] } = (await list.json()) as { siteEntry?: { siteUrl: string; permissionLevel: string }[] };
  const site = propertyFor(sitemap, siteEntry.filter((s) => s.permissionLevel !== 'siteUnverifiedUser').map((s) => s.siteUrl));
  if (!site) throw new Error('This service account has no access to that site. Add its email as an owner of the site in Search Console.');
  const res = await f(`${base}/${encodeURIComponent(site)}/sitemaps/${encodeURIComponent(sitemap)}`, { method: 'PUT', headers });
  if (!res.ok) throw new Error(await reason(res));
  return site;
}
