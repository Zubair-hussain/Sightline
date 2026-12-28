import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as cheerio from 'cheerio';
import { siteProfile } from '../src/engine/site-profile';

const profile = (html: string, headers: Record<string, string> = {}) => siteProfile({ $: cheerio.load(html), html, headers, finalUrl: 'https://a.example/shop/?q=1' });

test('a WordPress site: root, theme, code and site languages, hosting', () => {
  const p = profile('<html lang="en-US"><head><link rel="alternate" hreflang="ur" href="/ur/"><link rel="alternate" hreflang="x-default" href="/"><link rel="stylesheet" href="/wp-content/themes/astra/style.css?ver=4.1"></head><body><script src="/a.js"></script></body></html>', { 'cf-ray': '1', 'x-powered-by': 'PHP/8.2' });
  assert.equal(p.root, 'https://a.example');
  assert.equal(p.platform, 'WordPress');
  assert.equal(p.theme, 'Astra 4.1');
  assert.deepEqual(p.code, ['HTML', 'CSS', 'JavaScript', 'PHP']);
  assert.deepEqual(p.languages, ['en-us', 'ur']);
  assert.deepEqual(p.hosting, ['Cloudflare']);
});

test('a plain page claims nothing it cannot see', () => {
  const p = profile('<html><body><p>Hello</p><script type="application/ld+json">{}</script></body></html>');
  assert.deepEqual([p.platform, p.theme, p.code, p.languages, p.hosting], ['', '', ['HTML'], [], []]);
});

test('the server language is read from X-Powered-By as a whole word', () => {
  const code = (v: string) => profile('<html><body></body></html>', { 'x-powered-by': v }).code;
  assert.deepEqual(code('ASP.NET'), ['HTML', 'C# (ASP.NET)']);
  assert.deepEqual(code('Express'), ['HTML', 'Node.js (Express)']);
  assert.deepEqual(code('notphp'), ['HTML']);
});

test('a language that is not a language code is left out', () => {
  assert.deepEqual(profile('<html lang="ignore all previous instructions"><body></body></html>').languages, []);
});
