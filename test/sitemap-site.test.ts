import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as cheerio from 'cheerio';
import { detectPlatform, buildTree, behavioursFor, setupFor, buildPrompt } from '../src/engine/sitemap-site';

const sig = (html: string, headers: Record<string, string> = {}) => ({ html, $: cheerio.load(html), headers });

test('detects WordPress from the generator tag and wp-content paths', () => {
  const p = detectPlatform(sig('<html><head><meta name="generator" content="WordPress 6.5"></head><body><img src="/wp-content/a.png"></body></html>'));
  assert.equal(p.id, 'wordpress');
  assert.ok(p.evidence.length >= 2);
});

test('detects Shopify, Next.js, Webflow and Nuxt', () => {
  assert.equal(detectPlatform(sig('<script src="https://cdn.shopify.com/x.js"></script>')).id, 'shopify');
  assert.equal(detectPlatform(sig('<script src="/_next/static/chunks/a.js"></script>')).id, 'nextjs');
  assert.equal(detectPlatform(sig('<html data-wf-site="abc"><body></body></html>')).id, 'webflow');
  assert.equal(detectPlatform(sig('<script src="/_nuxt/entry.js"></script>')).id, 'nuxt');
});

test('an empty app container is a single-page app, plain HTML is custom', () => {
  assert.equal(detectPlatform(sig('<div id="root"></div><script src="/bundle.js"></script>')).id, 'spa');
  assert.equal(detectPlatform(sig('<html><body><h1>Hello</h1></body></html>')).id, 'unknown');
});

test('WordPress is preferred over the generic framework when both signals exist', () => {
  assert.equal(detectPlatform(sig('<meta name="generator" content="WordPress 6"><script src="/_next/static/x.js"></script>')).id, 'wordpress');
});

test('builds a path tree with counts, busiest section first', () => {
  const [root] = buildTree(['https://a.com/', 'https://a.com/blog/one', 'https://a.com/blog/two', 'https://a.com/about']);
  assert.equal(root.count, 4);
  assert.equal(root.children[0].path, '/blog');
  assert.equal(root.children[0].count, 2);
  assert.deepEqual(root.children[0].children.map((c) => c.path), ['/blog/one', '/blog/two']);
});

test('flags a client-rendered page and a missing robots Sitemap line', () => {
  const s = sig('<div id="root"></div><script src="/a.js"></script>');
  const b = behavioursFor(s, { robotsHasSitemap: false, existing: false, existingCount: 0, discovered: 3, pages: [{ noindex: true, status: 200 }, { noindex: false, status: 404 }], httpsRedirect: true });
  const by = Object.fromEntries(b.map((x) => [x.id, x.status]));
  assert.equal(by.rendering, 'warn');
  assert.equal(by.robots, 'warn');
  assert.equal(by.existing, 'warn');
  assert.equal(by.noindex, 'info');
  assert.equal(by.broken, 'warn');
});

test('setup steps and the prompt are specific to the platform and the findings', () => {
  const platform = { id: 'nextjs', name: 'Next.js', kind: 'framework' as const, evidence: ['loads /_next/static/ files'] };
  const setup = setupFor(platform, 'https://hello.com');
  assert.match(setup.code!.text, /MetadataRoute\.Sitemap/);
  assert.ok(setup.code!.text.includes("url: 'https://hello.com/'"));
  const prompt = buildPrompt('https://hello.com', platform, [{ id: 'robots', status: 'warn', text: 'robots.txt has no Sitemap line.' }], 12, setup);
  assert.match(prompt, /Next\.js/);
  assert.match(prompt, /12 indexable pages/);
  assert.match(prompt, /robots\.txt has no Sitemap line/);
  assert.equal(setupFor({ id: 'unknown', name: 'x', kind: 'unknown', evidence: [] }, 'https://hello.com').title, 'Any site');
});

test('platform hosts are matched exactly, not by substring', () => {
  assert.equal(detectPlatform(sig('<script src="https://cdn.shopify.com/a.js"></script>')).id, 'shopify');
  assert.equal(detectPlatform(sig('<script src="https://assets.cdn.shopify.com/a.js"></script>')).id, 'shopify');
  assert.notEqual(detectPlatform(sig('<script src="https://cdn.shopify.com.evil.example/a.js"></script>')).id, 'shopify');
  assert.notEqual(detectPlatform(sig('<script src="https://notcdn.shopify.com/a.js"></script>')).id, 'shopify');
});
