import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as cheerio from 'cheerio';
import { socialChecks } from '../src/engine/social';

const run = (head: string) => socialChecks(cheerio.load(`<html><head>${head}</head><body></body></html>`), 'https://example.com/page');
const byId = (cs: SL.Check[], id: string) => cs.find((c) => c.id === id);

test('a complete set of social tags passes', () => {
  const cs = run(`<link rel="canonical" href="https://example.com/page">
    <meta property="og:title" content="A good title for sharing"><meta property="og:description" content="A description that is long enough to read well in a link preview card.">
    <meta property="og:image" content="https://example.com/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Preview">
    <meta property="og:url" content="https://example.com/page"><meta property="og:type" content="website"><meta property="og:site_name" content="Example"><meta property="og:locale" content="en_US">
    <meta name="twitter:card" content="summary_large_image">`);
  assert.ok(cs.every((c) => c.status === 'pass'), JSON.stringify(cs.filter((c) => c.status !== 'pass')));
});

test('missing Open Graph tags fail and are listed', () => {
  const c = byId(run(''), 'seo.og')!;
  assert.equal(c.status, 'fail');
  assert.match(c.detail, /og:title.*og:image/);
});

test('relative, small and undeclared images are flagged', () => {
  const c = byId(run('<meta property="og:image" content="/og.png"><meta property="og:image:width" content="300"><meta property="og:image:height" content="200">'), 'seo.og-image')!;
  assert.equal(c.status, 'warn');
  assert.ok(c.items.some((i) => /relative/.test(i)) && c.items.some((i) => /only 300/.test(i)));
});

test('og:url that differs from the canonical is flagged', () => {
  const c = byId(run('<link rel="canonical" href="https://example.com/page"><meta property="og:url" content="https://example.com/other">'), 'seo.og-url')!;
  assert.equal(c.status, 'warn');
});

test('invalid twitter card types are flagged', () => {
  assert.equal(byId(run('<meta name="twitter:card" content="big">'), 'seo.twitter')!.status, 'warn');
  assert.equal(byId(run(''), 'seo.twitter')!.status, 'warn');
});

import { ogImageReachCheck } from '../src/engine/social';
const reach = (head: string, res: { status: number; headers: Record<string, string>; bytes: number }) =>
  ogImageReachCheck(cheerio.load(`<html><head>${head}</head></html>`), 'https://example.com/p', async () => res);
const OG = '<meta property="og:image" content="/card.png">';

test('og:image that loads as an image passes', async () => {
  const c = await reach(OG, { status: 200, headers: { 'content-type': 'image/png', 'content-length': '120000' }, bytes: 0 });
  assert.equal(c?.status, 'pass');
});
test('og:image returning 404 fails', async () => {
  const c = await reach(OG, { status: 404, headers: {}, bytes: 0 });
  assert.equal(c?.status, 'fail');
});
test('og:image that is HTML fails, and a huge image is flagged', async () => {
  assert.equal((await reach(OG, { status: 200, headers: { 'content-type': 'text/html' }, bytes: 0 }))?.status, 'fail');
  const big = await reach(OG, { status: 200, headers: { 'content-type': 'image/jpeg', 'content-length': String(9 * 1024 * 1024) }, bytes: 0 });
  assert.equal(big?.status, 'info');
  assert.match(big!.detail ?? JSON.stringify(big), /8 MB/);
});
test('no og:image means no reachability check', async () => {
  assert.equal(await reach('', { status: 200, headers: {}, bytes: 0 }), null);
});
