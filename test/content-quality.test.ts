import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as cheerio from 'cheerio';
import { assess, contentQualityChecks, measureContent } from '../src/engine/content-quality';

const page = (body: string, head = '') => cheerio.load(`<html><head>${head}</head><body><main>${body}</main></body></html>`);

// Flat, filler-heavy, generic: the shape of mass-produced pages.
const sentence = (i: number) => `In today's fast-paced digital world, it's important to note that businesses must leverage seamless solutions number ${i % 3}.`;
const sloppy = '<h2>Introduction</h2>' + Array.from({ length: 40 }, (_, i) => sentence(i)).join(' ') + '<h2>Conclusion</h2><h2>Key takeaways</h2><h2>Final thoughts</h2>'
  + Array.from({ length: 6 }, (_, i) => `<a href="https://shop.example/p${i}?tag=site-20">Buy</a>`).join(' ');

// Varied rhythm, numbers, names, first-hand detail, a byline, a date and sources.
const human = `<p class="byline">By Priya Nair</p><time datetime="2026-11-02">2 Nov 2026</time>
<p>I tested six hosting plans on a 2 GB WordPress site over 14 days. The cheapest, Hetzner at 4.51 EUR, returned a median 212 ms time to first byte from Frankfurt.</p>
<p>It failed twice. At 03:10 UTC on 9 November the origin stopped answering for 11 minutes, which our uptime monitor logged as a 502.</p>
<p>Why does that matter? Because a store loses orders in those minutes, and no benchmark average shows it.</p>
<p>We measured again after enabling caching, and Cloudflare cut the median to 64 ms. Details and raw numbers are in the <a href="https://example.org/data">published spreadsheet</a>, and Google's <a href="https://web.dev/ttfb/">TTFB guidance</a> explains the thresholds.</p>
<p>"I moved three client sites after seeing this," wrote Daniel Brooks in the forum. Sofia Martinez replied that she kept Linode because support answered in 4 minutes.</p>
<p>Short answer: pick by measured uptime, not by price. Longer answer: read the table below, then run your own test for a week before moving anything.</p>`.repeat(2);

test('mass-produced style text is flagged and explained', () => {
  const a = assess(measureContent(page(sloppy), 'https://spam.example/post'));
  assert.equal(a.risk, 'high');
  assert.ok(a.reasons.some((r) => /Stock phrases/.test(r)) && a.reasons.some((r) => /same length|repeats/.test(r)) && a.reasons.some((r) => /affiliate/.test(r)));
});

test('specific, first-hand writing with an author, date and sources is low risk', () => {
  const s = measureContent(page(human), 'https://blog.example/post');
  assert.ok(s.firstHand >= 2 && s.hasAuthor && s.hasDate && s.externalSources >= 2);
  assert.equal(assess(s).risk, 'low');
});

test('the audit check carries a clear disclaimer and a fix', () => {
  const [c] = contentQualityChecks(page(sloppy), 'https://spam.example/post');
  assert.equal(c.id, 'quality.overall');
  assert.ok(c.status === 'fail' || c.status === 'warn');
  assert.match(c.detail, /not proof of how the page was made/);
  assert.ok(c.fix.length > 20 && c.items.length >= 2);
});

test('pages with very little text are not judged', () => {
  const [c] = contentQualityChecks(page('<p>Hello world, this is short.</p>'), 'https://a.example/');
  assert.equal(c.status, 'info');
});
