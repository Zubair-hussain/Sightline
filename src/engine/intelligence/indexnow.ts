import { IntegrationError, timedFetch, type Fetch } from './fetcher';

/**
 * IndexNow: tells participating search engines (Bing, Yandex, Naver, Seznam and others) that URLs
 * changed. The caller must host the key at https://<host>/<key>.txt. Google does not use IndexNow.
 */
export async function submitIndexNow(urls: string[], key: string, f: Fetch = fetch as unknown as Fetch): Promise<{ submitted: number; host: string }> {
  if (!/^[A-Za-z0-9-]{8,128}$/.test(key)) throw new IntegrationError('The IndexNow key must be 8 to 128 letters, numbers or dashes.', 400);
  const parsed = urls.map((u) => new URL(u));
  if (!parsed.length || parsed.length > 100) throw new IntegrationError('Submit between 1 and 100 URLs.', 400);
  const host = parsed[0].host;
  if (parsed.some((u) => u.host !== host || u.protocol !== 'https:')) throw new IntegrationError('All URLs must be https:// and on the same host.', 400);
  const res = await timedFetch(f, 'https://api.indexnow.org/indexnow', {
    method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList: parsed.map((u) => u.href) }),
  });
  if (res.status === 403) throw new IntegrationError('IndexNow could not verify the key. Host the key file at the keyLocation first.', 403);
  if (res.status !== 200 && res.status !== 202) throw new IntegrationError(`IndexNow answered ${res.status}.`);
  return { submitted: parsed.length, host };
}
