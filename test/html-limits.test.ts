import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyOf, loadHtml, PageTooComplexError, withinCpuLimit } from '../src/engine/html';
import { auditSeo } from '../src/engine/seo';
import { parseRobots, parseSitemapXml, robotsMatch } from '../src/engine/site';
import type { Page } from '../src/engine/page';

/** Runs `fn` and fails if it kept the process busy for longer than `ms`. */
function quick(ms: number, fn: () => void) {
  const t = Date.now();
  fn();
  assert.ok(Date.now() - t < ms, `took ${Date.now() - t} ms`);
}

test('ordinary pages parse as before', () => {
  const $ = loadHtml('<!doctype html><title>Hi</title><ul><li>a<li>b</ul>');
  assert.equal($('title').text(), 'Hi');
  assert.equal($('li').length, 2);
  assert.equal(loadHtml('<div>'.repeat(500) + 'x')('body').text(), 'x');
});

test('pages written to hang the parser are stopped', () => {
  const pages = {
    deep: '<div>'.repeat(20_000) + 'x',
    attributes: '<a ' + Array.from({ length: 200_000 }, (_, i) => `a${i}=1`).join(' ') + '>',
    formatting: Array.from({ length: 4000 }, (_, i) => `<b i=${i}><p>`).join(''),
    many: '<i></i>'.repeat(160_000),
  };
  for (const [name, html] of Object.entries(pages)) quick(8000, () => assert.throws(() => loadHtml(html), PageTooComplexError, name));
});

test('the limit ends endless work, and passes results and errors through', () => {
  assert.throws(() => withinCpuLimit(50, () => { for (;;); }), PageTooComplexError);
  assert.equal(withinCpuLimit(1000, () => withinCpuLimit(1000, () => 7) + 1), 8);
  assert.throws(() => withinCpuLimit(1000, () => { throw new TypeError('own error'); }), /own error/);
});

test('a copy of the body can be cut without changing the page', () => {
  const $ = loadHtml('<body>keep<script>cut</script></body>');
  const copy = copyOf($);
  copy.find('script').remove();
  assert.equal(copy.text(), 'keep');
  assert.equal($('script').length, 1);
});

test('a very wide page is audited in linear time', () => {
  const html = Array.from({ length: 30_000 }, (_, i) => `<a href="/p${i}">l</a>`).join('');
  const page = { url: 'https://e.com/', finalUrl: 'https://e.com/', headers: {}, html, $: loadHtml(html), res: {} } as unknown as Page;
  quick(8000, () => auditSeo(page, { robots: null, pages: [], sitemap: { ok: false }, sitemapUrls: [], sitemapAlternates: [], origin: 'https://e.com', robotsStatus: 404 }));
});

test('robots.txt rules match the way Google documents', () => {
  for (const [rule, path, want] of [
    ['/fish', '/fish.html', true], ['/fish', '/Fish', false], ['/fish*', '/fishheads', true], ['/fish/', '/fish', false],
    ['/*.php', '/folder/any.php.file', true], ['/*.php$', '/a.php', true], ['/*.php$', '/a.php?x', false], ['/*.php$', '/windows.PHP', false],
    ['/fish*.php', '/fishheads/catfish.php?id=1', true], ['/$', '/', true], ['/$', '/a', false], ['/a*a$', '/a', false], ['/a.b', '/axb', false], ['*', '/x', true],
  ] as const) assert.equal(robotsMatch(rule, path), want, `${rule} on ${path}`);
});

test('robots.txt and sitemaps written to hang a pattern finish at once', () => {
  quick(1000, () => assert.equal(parseRobots('User-agent: *\nDisallow: /' + '*a'.repeat(200) + 'b$').isBlocked('/' + 'a'.repeat(5000)), false));
  quick(1000, () => assert.deepEqual(parseSitemapXml('<urlset><url><loc>' + ' '.repeat(2_000_000)).locs, []));
  assert.deepEqual(parseSitemapXml('<urlset><url><loc>\n https://e.com/a?b=1&amp;c=2 </loc></url><url><loc> </loc></url></urlset>').locs, ['https://e.com/a?b=1&c=2']);
});
