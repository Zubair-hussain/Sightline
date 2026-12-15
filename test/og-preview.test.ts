import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as cheerio from 'cheerio';
import { readPreview, suggestTags, shareScore, detectStack, wordpressTheme } from '../src/engine/og-preview';

const page = (head: string) => cheerio.load(`<html><head>${head}</head><body></body></html>`);

test('reads Open Graph tags and resolves a relative image against the page', () => {
  const p = readPreview(page('<title>T</title><meta property="og:title" content="Hello"><meta property="og:image" content="/og.png"><meta name="twitter:card" content="summary_large_image">'), 'https://www.shop.com/a');
  assert.equal(p.title, 'Hello');
  assert.equal(p.image, 'https://www.shop.com/og.png');
  assert.equal(p.domain, 'shop.com');
  assert.equal(p.card, 'summary_large_image');
  assert.equal(p.tags.length, 3);
});

test('falls back to the title and meta description like the platforms do', () => {
  const p = readPreview(page('<title>Plain title</title><meta name="description" content="Plain description">'), 'https://x.com/');
  assert.equal(p.title, 'Plain title');
  assert.equal(p.description, 'Plain description');
  assert.equal(p.image, '');
});

test('the suggested tags are complete and escape quotes', () => {
  const s = suggestTags(readPreview(page('<meta property="og:title" content="Say &quot;hi&quot;">'), 'https://x.com/'));
  for (const t of ['og:title', 'og:description', 'og:image', 'og:image:width', 'og:image:alt', 'twitter:card']) assert.ok(s.includes(`"${t}"`), t);
  assert.ok(s.includes('Say &quot;hi&quot;'));
  assert.ok(!s.includes('"hi"'));
});

test('the share score drops with failures and warnings', () => {
  const c = (status: SL.Status) => ({ id: 'x', title: 'x', status, detail: '', weight: 1 }) as SL.Check;
  assert.equal(shareScore([c('pass'), c('pass')]), 100);
  assert.equal(shareScore([c('pass'), c('fail')]), 50);
  assert.ok(shareScore([c('warn')]) > shareScore([c('fail')]));
  assert.equal(shareScore([]), 0);
});

test('finds the WordPress theme, its version and common builders', () => {
  const html = `<html><head><meta name="generator" content="WordPress 6.7">
    <link rel="stylesheet" href="https://x.com/wp-content/themes/twentytwentyfour/style.css?ver=1.2">
    <link rel="stylesheet" href="https://x.com/wp-content/plugins/elementor/assets/a.css"></head>
    <body><img src="https://x.com/wp-content/themes/twentytwentyfour/a.png"></body></html>`;
  assert.deepEqual(wordpressTheme(html), { name: 'Twentytwentyfour', slug: 'twentytwentyfour', version: '1.2' });
  const stack = detectStack({ $: cheerio.load(html), html, headers: {} });
  assert.equal(stack.platform.id, 'wordpress');
  assert.equal(stack.theme?.slug, 'twentytwentyfour');
  assert.ok(stack.builtWith.includes('Elementor'));
  assert.equal(wordpressTheme('<p>no theme</p>'), undefined);
});

test('names a framework when the page is not WordPress', () => {
  const html = '<html><body><div id="__next"></div><script src="/_next/static/chunks/a.js"></script></body></html>';
  const stack = detectStack({ $: cheerio.load(html), html, headers: {} });
  assert.match(stack.platform.name, /Next/i);
  assert.equal(stack.theme, undefined);
});
