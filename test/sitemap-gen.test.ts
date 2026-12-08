import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateSitemap, sitemapLoc, priorityFor } from '../src/engine/sitemap-gen';

const page = (url: string, status = 200, noindex = false) => ({ url, status, noindex });

test('lists indexable same-host pages once, home page first', () => {
  const sm = generateSitemap('https://example.com', [
    page('https://example.com/about'),
    page('https://example.com/'),
    page('https://example.com/about?utm_source=x#top'),
    page('https://example.com/blog/post-1'),
  ], new Date('2026-12-08T10:00:00Z'));
  assert.deepEqual(sm.urls, ['https://example.com/', 'https://example.com/about', 'https://example.com/blog/post-1']);
  assert.match(sm.xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(sm.xml, /<lastmod>2026-12-08<\/lastmod>/);
  assert.match(sm.xml, /<loc>https:\/\/example\.com\/<\/loc>\s*<lastmod>[^<]+<\/lastmod>\s*<priority>1\.0<\/priority>/);
});

test('skips errors, noindex pages and other hosts, and says why', () => {
  const sm = generateSitemap('https://example.com', [
    page('https://example.com/ok'), page('https://example.com/gone', 404), page('https://example.com/private', 200, true),
    page('https://other.com/x'), page('mailto:a@b.c'),
  ]);
  assert.deepEqual(sm.urls, ['https://example.com/ok']);
  assert.deepEqual(sm.skipped.map((s) => s.reason).sort(), ['HTTP 404', 'different host', 'noindex', 'not a web address']);
});

test('escapes XML characters in addresses', () => {
  const sm = generateSitemap('https://example.com', [page('https://example.com/s?a=1&b=2')]);
  assert.match(sm.xml, /<loc>https:\/\/example\.com\/s\?a=1&amp;b=2<\/loc>/);
  assert.doesNotMatch(sm.xml, /b=2<\/loc>.*&b=/);
});

test('normalises index.html and keeps meaningful query strings', () => {
  assert.equal(sitemapLoc('https://example.com/docs/index.html'), 'https://example.com/docs/');
  assert.equal(sitemapLoc('https://example.com/p?id=7&fbclid=z'), 'https://example.com/p?id=7');
  assert.equal(priorityFor('https://example.com/a/b/c/d'), '0.4');
});
