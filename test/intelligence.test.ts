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
