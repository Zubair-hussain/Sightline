import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AMAZON_ACTOR_ID, auditAmazonListing, maxChargeUsd, parseAmazonProduct, readAmazonRun, startAmazonRun, toListing } from '../src/engine/intelligence/amazon';
import type { Fetch } from '../src/engine/intelligence/fetcher';

const env = { APIFY_TOKEN: 'secret-token' };
const RUN = 'HG7ML7M8z78YcAPEB';
const DATASET = 'wmKPijuyDnPZAPRMk';
type Call = { url: string; init: Parameters<Fetch>[1] };
/** Answers each request in turn and records it. */
function fake(...answers: { status?: number; body?: unknown }[]) {
  const calls: Call[] = [];
  const f: Fetch = async (url, init) => {
    calls.push({ url, init });
    const { status = 200, body = {} } = answers[calls.length - 1] ?? {};
    return { ok: status < 400, status, json: async () => body, text: async () => JSON.stringify(body) };
  };
  return { f, calls };
}
const status = (code: number) => (e: unknown) => (e as { status: number }).status === code;

// Field names from the Actor's published sample output.
const ITEM = {
  title: 'SanDisk 1TB Extreme microSDXC UHS-I Memory Card with Adapter - Up to 190MB/s, C10, U3, V30, 4K, 5K, A2', url: 'https://www.amazon.com/dp/B09X7MPX8L', asin: 'B09X7MPX8L',
  inStock: true, brand: 'SanDisk', price: { value: 145.5, currency: '$' }, stars: 4.8, reviewsCount: 36704, breadCrumbs: 'Electronics › Memory Cards',
  thumbnailImage: 'https://m.media-amazon.com/images/I/x.jpg', description: null, features: ['one', 'two', 'three', 'four', 'five'],
};

test('product links and ASINs become one clean address', () => {
  assert.deepEqual(parseAmazonProduct(' b09x7mpx8l '), { asin: 'B09X7MPX8L', marketplace: 'com', url: 'https://www.amazon.com/dp/B09X7MPX8L' });
  for (const link of ['https://www.amazon.de/Some-Name/dp/B09X7MPX8L/ref=sr_1_1?tag=x&th=1', 'amazon.de/gp/product/B09X7MPX8L', 'https://m.amazon.de/gp/aw/d/B09X7MPX8L']) {
    assert.equal(parseAmazonProduct(link).url, 'https://www.amazon.de/dp/B09X7MPX8L', link);
  }
  assert.equal(parseAmazonProduct('B09X7MPX8L', 'co.uk').url, 'https://www.amazon.co.uk/dp/B09X7MPX8L');
});

test('anything that is not an Amazon product is refused before Apify is called', () => {
  for (const bad of ['', 'hello', 'https://www.amazon.com/s?k=keyboard', 'https://amazon.com.evil.example/dp/B09X7MPX8L', 'https://evil.example/amazon.com/dp/B09X7MPX8L', 'https://notamazon.com/dp/B09X7MPX8L', 'http://127.0.0.1/dp/B09X7MPX8L']) {
    assert.throws(() => parseAmazonProduct(bad), status(400), bad);
  }
  assert.throws(() => parseAmazonProduct('B09X7MPX8L', 'evil.example'), status(400));
});

test('a run asks for one product, caps the cost and keeps the token out of the address', async () => {
  const { f, calls } = fake({ status: 201, body: { data: { id: RUN } } });
  assert.equal(await startAmazonRun(parseAmazonProduct('B09X7MPX8L'), env, f), RUN);
  const url = new URL(calls[0].url);
  assert.equal(url.origin + url.pathname, `https://api.apify.com/v2/actors/${AMAZON_ACTOR_ID}/runs`);
  assert.equal(url.searchParams.get('maxTotalChargeUsd'), '0.05');
  assert.ok(!calls[0].url.includes('secret-token'));
  assert.equal(calls[0].init!.headers!.authorization, 'Bearer secret-token');
  const input = JSON.parse(calls[0].init!.body!);
  assert.deepEqual(input.categoryOrProductUrls, [{ url: 'https://www.amazon.com/dp/B09X7MPX8L' }]);
  assert.equal(input.maxItemsPerStartUrl, 1);
});

test('a missing token and a bad cost limit stop before any request', async () => {
  const { f, calls } = fake();
  await assert.rejects(startAmazonRun(parseAmazonProduct('B09X7MPX8L'), {}, f), status(503));
  await assert.rejects(startAmazonRun(parseAmazonProduct('B09X7MPX8L'), { ...env, APIFY_MAX_CHARGE_USD: '500' }, f), status(503));
  assert.throws(() => maxChargeUsd({ APIFY_MAX_CHARGE_USD: 'free' }));
  assert.equal(calls.length, 0);
});

test('a finished run becomes a scored report', async () => {
  const { f, calls } = fake({ body: { data: { id: RUN, actId: AMAZON_ACTOR_ID, status: 'SUCCEEDED', defaultDatasetId: DATASET } } }, { body: [ITEM] });
  const r = await readAmazonRun(RUN, env, 5, f);
  assert.equal(r.status, 'done');
  if (r.status !== 'done') return;
  assert.equal(r.report.listing.price?.value, 145.5);
  assert.equal(r.report.score, 100);
  assert.equal(r.report.checks.find((c) => c.id === 'amazon.images')!.status, 'info', 'an unreported gallery is not a failure');
  assert.ok(calls[1].url.startsWith(`https://api.apify.com/v2/datasets/${DATASET}/items?`));
});

test('a run still working says so, and a failed one is an error', async () => {
  const run = (s: string) => fake({ body: { data: { actId: AMAZON_ACTOR_ID, status: s } } }).f;
  assert.deepEqual(await readAmazonRun(RUN, env, 0, run('RUNNING')), { status: 'running' });
  await assert.rejects(readAmazonRun(RUN, env, 0, run('TIMED-OUT')), status(502));
});

test('runs of other Actors in the same account stay private', async () => {
  const { f, calls } = fake({ body: { data: { actId: 'someOtherActor1', status: 'SUCCEEDED', defaultDatasetId: DATASET } } });
  await assert.rejects(readAmazonRun(RUN, env, 0, f), status(404));
  assert.equal(calls.length, 1, 'its results are never requested');
  await assert.rejects(readAmazonRun('../users/me', env, 0, f), status(400));
});

test('Apify problems become clear errors that never contain the token', async () => {
  for (const [code, want] of [[401, 502], [402, 502], [429, 429], [500, 502]] as const) {
    await assert.rejects(startAmazonRun(parseAmazonProduct('B09X7MPX8L'), env, fake({ status: code }).f), (e: Error) => status(want)(e) && !e.message.includes('secret-token'));
  }
  const gone = fake({ body: { data: { actId: AMAZON_ACTOR_ID, status: 'SUCCEEDED', defaultDatasetId: DATASET } } }, { body: [{ error: 'product_not_found' }] });
  await assert.rejects(readAmazonRun(RUN, env, 0, gone.f), status(404));
});

test('a weak listing gets specific fixes, and markup in Amazon text is removed', () => {
  const l = toListing({ title: 'CHEAP!!! <img src=x onerror=alert(1)> Cable', features: ['One'], inStock: false, stars: 2.9, reviewsCount: 12, url: 'javascript:alert(1)' });
  assert.ok(!/[<>]/.test(l.title));
  assert.equal(l.url, '');
  const r = auditAmazonListing(l);
  assert.ok(r.score !== null && r.score < 40);
  for (const id of ['amazon.stock', 'amazon.rating']) assert.equal(r.checks.find((c) => c.id === id)!.status, 'fail');
  assert.ok(r.checks.filter((c) => c.status === 'fail' || c.status === 'warn').every((c) => c.fix), 'every problem has a fix');
});
