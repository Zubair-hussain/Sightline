import { test } from 'node:test';
import assert from 'node:assert/strict';
import { integrationStatus } from '../src/engine/intelligence/config';
import { rankingReadiness } from '../src/engine/intelligence/readiness';
import { submitIndexNow } from '../src/engine/intelligence/indexnow';
import { bingQueries } from '../src/engine/intelligence/bing';
import { pageSpeed } from '../src/engine/intelligence/psi';
import { check, category } from '../src/engine/util';
import { reportWith } from './fixtures';
import type { Fetch } from '../src/engine/intelligence/fetcher';

const reply = (status: number, body: unknown = {}): Fetch => async () => ({ ok: status < 400, status, json: async () => body, text: async () => JSON.stringify(body) });

test('status reports which keys are set and never their values', () => {
  const s = integrationStatus({ GOOGLE_PSI_API_KEY: 'secret-value', BING_WEBMASTER_API_KEY: ' ' });
  assert.equal(s.find((i) => i.id === 'psi')!.configured, true);
  assert.equal(s.find((i) => i.id === 'bing')!.configured, false);
  assert.ok(!JSON.stringify(s).includes('secret-value'));
});

test('readiness scales the measured parts to 100 and lists what it cannot measure', () => {
  const seo = category('seo', [
    check('seo.title', 't', 'pass'), check('seo.description', 'd', 'pass'), check('seo.h1', 'h', 'pass'),
    check('seo.indexable', 'i', 'pass'), check('seo.schema', 's', 'fail'),
  ], {});
  const r = rankingReadiness(reportWith({ seo }));
  assert.ok(r.score !== null && r.score > 50 && r.score < 100);
  assert.equal(r.notMeasured.length, 2);
  assert.match(r.disclaimer, /not Google/);
  assert.equal(rankingReadiness(reportWith({})).score, null);
});

test('IndexNow validates input and maps responses', async () => {
  await assert.rejects(() => submitIndexNow(['https://a.com/x'], 'short', reply(200)), /8 to 128/);
  await assert.rejects(() => submitIndexNow(['https://a.com/x', 'https://b.com/y'], 'abcdefgh12', reply(200)), /same host/);
  await assert.rejects(() => submitIndexNow(['http://a.com/x'], 'abcdefgh12', reply(200)), /https/);
  await assert.rejects(() => submitIndexNow(['https://a.com/x'], 'abcdefgh12', reply(403)), /key file/);
  assert.deepEqual(await submitIndexNow(['https://a.com/x', 'https://a.com/y'], 'abcdefgh12', reply(202)), { submitted: 2, host: 'a.com' });
});

test('Bing queries are parsed and key errors are explained', async () => {
  const rows = await bingQueries('https://a.com/', 'k', reply(200, { d: [{ Query: 'seo audit', Impressions: 10, Clicks: 2, AvgImpressionPosition: 4.5 }, { Query: '' }] }));
  assert.deepEqual(rows, [{ query: 'seo audit', impressions: 10, clicks: 2, avgPosition: 4.5 }]);
  await assert.rejects(() => bingQueries('https://a.com/', 'bad', reply(403)), /not verified/);
});

test('PageSpeed result is reduced to the numbers we show', async () => {
  const r = await pageSpeed('https://a.com/', 'mobile', undefined, reply(200, { lighthouseResult: { categories: { performance: { score: 0.91 } }, audits: { 'largest-contentful-paint': { numericValue: 2100 } } } }));
  assert.equal(r.performance, 91); assert.equal(r.lcpMs, 2100); assert.equal(r.cls, null);
});

import * as gsc from '../src/engine/intelligence/gsc';

test('Search Console sign-in link asks only for read-only access', () => {
  const u = new URL(gsc.authUrl('id', 'https://x.test/cb', 'st'));
  assert.equal(u.searchParams.get('scope'), 'https://www.googleapis.com/auth/webmasters.readonly');
  assert.equal(u.searchParams.get('state'), 'st'); assert.equal(u.searchParams.get('access_type'), 'online');
});

test('Search Console code exchange, sites, performance and inspection', async () => {
  const t = await gsc.exchangeCode('c', 'id', 'sec', 'https://x.test/cb', reply(200, { access_token: 'AT', expires_in: 3600 }), 0);
  assert.deepEqual(t, { accessToken: 'AT', expiresAt: 3_540_000 });
  await assert.rejects(() => gsc.exchangeCode('c', 'id', 'sec', 'u', reply(400)), /sign-in/);
  const sites = await gsc.listSites('AT', reply(200, { siteEntry: [{ siteUrl: 'sc-domain:a.com', permissionLevel: 'siteOwner' }, { siteUrl: 'https://b.com/', permissionLevel: 'siteUnverifiedUser' }] }));
  assert.deepEqual(sites, [{ siteUrl: 'sc-domain:a.com', level: 'siteOwner' }]);
  const rows = await gsc.performance('AT', 'sc-domain:a.com', 'query', 28, reply(200, { rows: [{ keys: ['seo'], clicks: 3, impressions: 90, ctr: 0.033, position: 7.2 }] }));
  assert.deepEqual(rows, [{ key: 'seo', clicks: 3, impressions: 90, ctr: 0.033, position: 7.2 }]);
  const ins = await gsc.inspectUrl('AT', 'sc-domain:a.com', 'https://a.com/', reply(200, { inspectionResult: { indexStatusResult: { verdict: 'PASS', coverageState: 'Submitted and indexed' } } }));
  assert.equal(ins.verdict, 'PASS');
  await assert.rejects(() => gsc.listSites('AT', reply(401)), /expired/);
});

import { fetchSerp, analyzeSerp, pickProvider } from '../src/engine/intelligence/serp';

test('the search provider is chosen from the keys that are set', () => {
  assert.equal(pickProvider({}), null);
  assert.equal(pickProvider({ BRAVE_SEARCH_API_KEY: 'b' }), 'brave');
  assert.equal(pickProvider({ BRAVE_SEARCH_API_KEY: 'b', SERPAPI_KEY: 's' }), 'serpapi');
  assert.equal(pickProvider({ GOOGLE_CSE_API_KEY: 'k', GOOGLE_CSE_ID: 'c', SERPAPI_KEY: 's' }), 'google-cse');
  assert.equal(pickProvider({ GOOGLE_CSE_API_KEY: 'k' }), null);
});

test('search results are normalised for every provider and html is stripped', async () => {
  const g = await fetchSerp('seo', 3, { GOOGLE_CSE_API_KEY: 'k', GOOGLE_CSE_ID: 'c' }, reply(200, { items: [{ title: 'A &amp; B', link: 'https://a.com', snippet: 'x <b>y</b>' }] }));
  assert.deepEqual(g.results, [{ position: 1, title: 'A & B', url: 'https://a.com', description: 'x y' }]);
  const s = await fetchSerp('seo', 3, { SERPAPI_KEY: 's' }, reply(200, { organic_results: [{ position: 2, title: 'T', link: 'https://t.com', snippet: 'd' }] }));
  assert.equal(s.results[0].position, 2);
  const b = await fetchSerp('seo', 3, { BRAVE_SEARCH_API_KEY: 'b' }, reply(200, { web: { results: [{ title: 'B', url: 'https://b.com', description: '<strong>d</strong>' }] } }));
  assert.equal(b.results[0].description, 'd');
  await assert.rejects(() => fetchSerp('seo', 3, {}, reply(200)), /No search API/);
  await assert.rejects(() => fetchSerp('seo', 3, { SERPAPI_KEY: 's' }, reply(429)), /rate limit/);
});

test('SERP analysis finds common terms and gives concrete advice', () => {
  const rs = ['Free SEO audit tool for websites', 'Best free SEO audit checker online', 'SEO audit: free website checker'].map((title, i) => ({ position: i + 1, title, url: 'https://x.com/' + i, description: 'A long enough description of the page that explains what you get when you run it.' }));
  const a = analyzeSerp(rs, { title: 'Sightline', description: '' });
  assert.ok(a.commonTerms.includes('seo') && a.commonTerms.includes('audit') && a.commonTerms.includes('free'));
  assert.ok(a.suggestions.some((s) => /does not contain/.test(s)));
  assert.ok(a.suggestions.some((s) => /meta description/.test(s)));
  assert.deepEqual(analyzeSerp([]).suggestions, []);
});

import { strip } from '../src/engine/intelligence/serp';

test('snippet text never keeps tags or angle brackets', () => {
  assert.equal(strip('A &amp; B <b>bold</b>'), 'A & B bold');
  assert.equal(strip('<scr<script>ipt>x</scr</script>ipt>'), 'x');
  assert.equal(strip('&amp;lt;b&amp;gt;'), '&lt;b&gt;');
});

test('search falls back to the next provider when one refuses its key', async () => {
  const calls: string[] = [];
  const f: Fetch = async (url) => {
    calls.push(url);
    return new URL(url).hostname === 'www.googleapis.com' ? { ok: false, status: 403, json: async () => ({}), text: async () => '' }
      : { ok: true, status: 200, json: async () => ({ organic_results: [{ title: 'T', link: 'https://t.com', snippet: 'd' }] }), text: async () => '' };
  };
  const r = await fetchSerp('seo', 3, { GOOGLE_CSE_API_KEY: 'k', GOOGLE_CSE_ID: 'c', SERPAPI_KEY: 's' }, f);
  assert.equal(r.provider, 'serpapi'); assert.equal(calls.length, 2);
  await assert.rejects(() => fetchSerp('seo', 3, { GOOGLE_CSE_API_KEY: 'k', GOOGLE_CSE_ID: 'c' }, f), /refused the API key/);
});
