import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createVerify, generateKeyPairSync } from 'node:crypto';
import { getToken, parseUrls, propertyFor, readKey, requestIndexing, signedRequest, submitSitemap, SCOPES, type Fetch } from '../lib/google';

const pair = generateKeyPairSync('rsa', { modulusLength: 2048, publicKeyEncoding: { type: 'spki', format: 'pem' }, privateKeyEncoding: { type: 'pkcs8', format: 'pem' } });
const file = JSON.stringify({ type: 'service_account', client_email: 'bot@test.iam.gserviceaccount.com', private_key: pair.privateKey });

/** Records calls and answers them in order. */
function fake(...answers: [number, unknown][]) {
  const calls: { url: string; init?: RequestInit }[] = [];
  const f = (async (url: string, init?: RequestInit) => {
    calls.push({ url: String(url), init });
    const [status, body] = answers.shift()!;
    return new Response(status === 204 ? null : JSON.stringify(body), { status });
  }) as unknown as Fetch;
  return { f, calls };
}

test('the key signs a request Google can verify, and cannot be exported', async () => {
  const signer = await readKey(file);
  assert.equal(signer.key.extractable, false);
  const [head, claims, sig] = (await signedRequest(signer, SCOPES.indexing, 1_700_000_000_000)).split('.');
  assert.ok(createVerify('RSA-SHA256').update(`${head}.${claims}`).verify(pair.publicKey, Buffer.from(sig, 'base64url')));
  assert.deepEqual(JSON.parse(Buffer.from(claims, 'base64url').toString()), { iss: signer.email, scope: SCOPES.indexing, aud: 'https://oauth2.googleapis.com/token', iat: 1_700_000_000, exp: 1_700_003_600 });
});

test('files that are not a service account key are refused', async () => {
  await assert.rejects(readKey('nope'), /not valid JSON/);
  await assert.rejects(readKey('{"type":"authorized_user"}'), /not a service account key/);
  await assert.rejects(readKey(JSON.stringify({ type: 'service_account', client_email: 'a', private_key: 'x' })), /could not be read/);
});

test('the private key is never part of what is sent', async () => {
  const { f, calls } = fake([200, { access_token: 'tok' }]);
  assert.equal(await getToken(await readKey(file), SCOPES.sitemap, f), 'tok');
  const sent = decodeURIComponent(String(calls[0].init?.body));
  assert.ok(!sent.includes('PRIVATE KEY') && !sent.includes(pair.privateKey.split('\n')[1]));
});

test('pages are checked, deduplicated and published', async () => {
  assert.deepEqual(parseUrls('https://a.com/x#top\n https://a.com/x \n\nhello\nftp://a.com'), { urls: ['https://a.com/x'], bad: ['hello', 'ftp://a.com'] });
  const { f, calls } = fake([200, {}], [403, { error: { message: 'Permission denied.' } }]);
  await requestIndexing('tok', 'https://a.com/x', f);
  assert.equal(calls[0].init?.body, '{"url":"https://a.com/x","type":"URL_UPDATED"}');
  await assert.rejects(requestIndexing('tok', 'https://a.com/x', f), /Permission denied\. Add the service account email as an owner/);
});

test('a sitemap goes to the Search Console property that covers it', async () => {
  assert.equal(propertyFor('https://blog.a.com/sitemap.xml', ['sc-domain:a.com', 'https://a.com/']), 'sc-domain:a.com');
  assert.equal(propertyFor('https://a.com/sitemap.xml', ['sc-domain:a.com', 'https://a.com/']), 'https://a.com/');
  assert.equal(propertyFor('https://nota.com/sitemap.xml', ['sc-domain:a.com']), undefined);
  const { f, calls } = fake([200, { siteEntry: [{ siteUrl: 'sc-domain:a.com', permissionLevel: 'siteOwner' }] }], [204, null], [200, {}]);
  assert.equal(await submitSitemap('tok', 'https://a.com/sitemap.xml', f), 'sc-domain:a.com');
  assert.equal(calls[1].init?.method, 'PUT');
  assert.ok(calls[1].url.endsWith('/sites/sc-domain%3Aa.com/sitemaps/https%3A%2F%2Fa.com%2Fsitemap.xml'));
  await assert.rejects(submitSitemap('tok', 'https://a.com/sitemap.xml', f), /no access to that site/);
});
