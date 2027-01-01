import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, type Server, type ServerResponse } from 'node:http';
import { checkLocalSite, findLocalServers, hasNoindex, judgeAddress, localAddress, pictureCheck, robotsMistakes } from '../src/engine/local-check';
import { BOTS } from '../src/engine/bots';
import { imageSize } from '../src/engine/image-size';
import { loadHtml } from '../src/engine/html';
import { parseRobots } from '../src/engine/site';
import { isLocalHost, normalizeInputUrl } from '../src/engine/util';
import { LOCAL, LOCAL_EN } from '../renderer/src/i18n-local';

function png(width: number, height: number): Buffer {
  const b = Buffer.alloc(33);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b);
  b.write('IHDR', 12, 'latin1');
  b.writeUInt32BE(width, 16);
  b.writeUInt32BE(height, 20);
  return b;
}

type Route = { type?: string; body?: string | Buffer; status?: number; headers?: Record<string, string> };
/** A dev server on a free port. `routes` gets its origin and the bot that asks. */
async function serve(routes: (path: string, origin: string, agent: string) => Route | undefined, run: (origin: string) => Promise<void>): Promise<void> {
  const server: Server = createServer((req, res: ServerResponse) => {
    const r = routes(req.url ?? '/', origin, String(req.headers['user-agent'] ?? '')) ?? { status: 404, body: 'not found', type: 'text/plain' };
    res.writeHead(r.status ?? 200, { 'content-type': r.type ?? 'text/html', ...r.headers });
    res.end(r.body ?? '');
  });
  await new Promise<void>((r) => { server.listen(0, 'localhost', r); });
  const origin = `http://localhost:${(server.address() as { port: number }).port}`;
  try { await run(origin); } finally { server.closeAllConnections(); await new Promise((r) => { server.close(r); }); }
}

const TEXT = '<h1>Fresh bread</h1><p>We bake sourdough, rye and wheat bread every morning and deliver it warm to your door before breakfast.</p>';
const head = (site: string, path = '/') => `<html><head><title>Fresh bread every morning</title><meta name="description" content="Sourdough, rye and wheat bread, baked every morning and delivered warm.">
<link rel="canonical" href="${site}${path}"><meta property="og:type" content="website"><meta property="og:site_name" content="Bakery"><meta property="og:locale" content="en_US">
<meta property="og:title" content="Fresh bread every morning"><meta property="og:description" content="Sourdough, rye and wheat bread, baked every morning and delivered warm."><meta property="og:url" content="${site}${path}">
<meta property="og:image" content="${site}/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Bread"><meta name="twitter:card" content="summary_large_image"></head>`;
const byId = (r: SL.LocalCheck, id: string) => r.checks.find((c) => c.id === id);

test('only addresses on this computer or its network are accepted', () => {
  assert.equal(localAddress('3000'), 'http://localhost:3000/');
  assert.equal(localAddress(':5173/about'), 'http://localhost:5173/about');
  assert.equal(localAddress('localhost:8000/a?b=1#c'), 'http://localhost:8000/a?b=1');
  assert.equal(localAddress('http://0.0.0.0:4000'), 'http://localhost:4000/');
  assert.equal(localAddress('192.168.1.20:3000'), 'http://192.168.1.20:3000/');
  for (const bad of ['hello.com', 'https://localhost.evil.com', 'http://127.0.0.1.evil.com', '8.8.8.8', '']) assert.throws(() => localAddress(bad), bad);
  assert.equal(isLocalHost('[::1]'), true);
  assert.equal(normalizeInputUrl('localhost:3000'), 'http://localhost:3000/');
  assert.equal(normalizeInputUrl('hello.com'), 'https://hello.com/');
});

test('addresses that cannot work for a bot are named', () => {
  const s = (v: string, site: string | null = 'https://hello.com') => judgeAddress(v, site).status;
  assert.equal(s('https://hello.com/about'), 'pass');
  assert.equal(s('https://www.hello.com/'), 'pass');
  assert.equal(s('https://hello.com/what-is-undefined-behavior'), 'pass');
  for (const v of ['', '/about', 'hello.com', 'https://example.com/', 'https://your-site.com/x', 'https://undefined/about', 'https://hello.com/undefined', '${SITE}/a', 'https://hello.com/{{ path }}', '%PUBLIC_URL%/a', 'https://other.com/']) assert.equal(s(v), 'fail', v);
  for (const v of ['http://localhost:3000/', 'http://hello.com/', 'https://hello.com:3000/', 'https://hello.com//about']) assert.equal(s(v), 'warn', v);
  assert.equal(judgeAddress('https://cdn.other.com/og.png', 'https://hello.com', 'file').status, 'pass');
});

test('robots.txt is read for each bot by its own group, with the line that decides', () => {
  const r = parseRobots('User-agent: *\nDisallow: /private\n\nUser-agent: GPTBot/1.0\nUser-agent: ClaudeBot\nDisallow: /\nAllow: /open\n\nUser-agent: Googlebot\nDisallow: /g');
  assert.deepEqual(r.verdict(['gptbot'], '/'), { allowed: false, rule: 'Disallow: /', line: 6 });
  assert.equal(r.verdict(['claudebot'], '/open/a').allowed, true);
  assert.equal(r.verdict(['googlebot'], '/private').allowed, true, 'a named bot ignores the * group');
  assert.equal(r.verdict(['applebot', 'googlebot'], '/g').allowed, false, 'Applebot follows the Googlebot rules');
  assert.equal(r.verdict(['bingbot'], '/private').line, 2);
  assert.equal(r.isBlocked('/private'), true);
  assert.equal(r.isBlocked('/'), false);
});

test('robots.txt mistakes are found with their line', () => {
  assert.deepEqual(robotsMistakes('\uFEFF# ok\nUser-agent: *\nDisallow:\nAllow: /\nCrawl-delay: 5\nSitemap: https://hello.com/sitemap.xml\n'), []);
  const found = robotsMistakes('Disallow: /a\nUser-agent: *\nDissallow: /b\nDisallow: c\nNoindex: /d\nhello');
  assert.equal(found.length, 5);
  assert.match(found[0], /^Line 1: .*before any User-agent/);
  assert.match(found[1], /^Line 3: "dissallow"/);
});

test('noindex is read for the right bot', () => {
  const $ = (m: string) => loadHtml(`<html><head>${m}</head></html>`);
  assert.equal(hasNoindex(['googlebot'], $('<meta name="ROBOTS" content="NOINDEX">')), true);
  assert.equal(hasNoindex(['googlebot'], $('<meta name="bingbot" content="noindex">')), false);
  assert.equal(hasNoindex(['bingbot'], $('<meta name="bingbot" content="none">')), true);
  assert.equal(hasNoindex(['googlebot'], $('<meta name="robots" content="index, follow, max-image-preview:large">')), false);
  assert.equal(hasNoindex(['googlebot'], $(''), 'noindex'), true);
  assert.equal(hasNoindex(['googlebot'], $(''), 'otherbot: nofollow, noindex'), false);
  assert.equal(hasNoindex(['googlebot'], $(''), 'max-snippet: 5, noindex'), true);
});

test('picture sizes are read from PNG, GIF, JPEG and WebP files', () => {
  assert.deepEqual(imageSize(png(1200, 630)), { width: 1200, height: 630 });
  assert.deepEqual(imageSize(Buffer.from([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x40, 0x01, 0xf0, 0x00])), { width: 320, height: 240 });
  assert.deepEqual(imageSize(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xc0, 0, 17, 8, 0x02, 0x76, 0x04, 0xb0, 3, 0, 0])), { width: 1200, height: 630 });
  const webp = Buffer.alloc(30); webp.write('RIFF', 0, 'latin1'); webp.write('WEBPVP8X', 8, 'latin1'); webp.writeUIntLE(1199, 24, 3); webp.writeUIntLE(629, 27, 3);
  assert.deepEqual(imageSize(webp), { width: 1200, height: 630 });
  for (const junk of ['', 'GIF', '<svg/>', '\xff\xd8\xff\xff\xff\xff\xff']) assert.equal(imageSize(Buffer.from(junk, 'latin1')), null);
});

test('the real picture is compared with the size in the tags', () => {
  const file = (data: Buffer, type = 'image/png') => ({ status: 200, type, data, tooBig: false, error: null });
  assert.equal(pictureCheck('x', file(png(1200, 630)), { width: 1200, height: 630 }).status, 'pass');
  assert.match(pictureCheck('x', file(png(800, 420)), { width: 1200, height: 630 }).detail, /tags say 1200×630, but the picture is 800×420/);
  assert.equal(pictureCheck('x', file(png(200, 200)), { width: 0, height: 0 }).status, 'warn');
  assert.equal(pictureCheck('x', file(Buffer.from('<html>'), 'text/html'), { width: 0, height: 0 }).status, 'fail');
});

test('a finished site on localhost passes, with its picture taken from localhost', async () => {
  const site = 'https://hello.com';
  await serve((path) => ({
    '/': { body: `${head(site)}<body>${TEXT}</body></html>` }, '/og.png': { type: 'image/png', body: png(1200, 630) },
    '/robots.txt': { type: 'text/plain', body: `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n` },
    '/sitemap.xml': { type: 'application/xml', body: `<urlset><url><loc>${site}/</loc></url></urlset>` },
  } as Record<string, Route>)[path], async (origin) => {
    const r = await checkLocalSite(origin);
    assert.deepEqual(r.checks.filter((c) => c.status !== 'pass').map((c) => `${c.id} ${c.detail}`), []);
    assert.equal(r.score, 100);
    assert.equal(r.site, site);
    assert.equal(r.domain, 'hello.com');
    assert.deepEqual([r.picture?.from, r.picture?.width, r.picture?.height], ['localhost', 1200, 630]);
    assert.match(r.image, /^data:image\/png;base64,/);
    assert.equal(r.bots.length, BOTS.length);
    assert.ok(r.bots.every((b) => b.allowed && b.status === 200 && b.title === 'Fresh bread every morning'));
  });
});

test('an unfinished site gets every problem named', async () => {
  await serve((path, origin, agent) => {
    if (path === '/about' && /GPTBot/.test(agent)) return { status: 403, body: 'no' };
    return ({
      '/about': { body: `${head(origin)}<body>${TEXT}</body></html>`, headers: { 'x-robots-tag': 'noindex' } },
      '/og.png': { body: '<html>the app</html>' },
      '/robots.txt': { type: 'text/plain', body: `User-agent: LinkedInBot\nDisallow: /\n\nUser-agent: *\nDisallow: /gone\nSitemap: ${origin}/sitemap.xml` },
      '/sitemap.xml': { type: 'application/xml', body: `<urlset><url><loc>${origin}/about</loc></url><url><loc>${origin}/gone</loc></url></urlset>` },
    } as Record<string, Route>)[path];
  }, async (origin) => {
    const r = await checkLocalSite(`${origin}/about`, { site: 'hello.com' });
    assert.equal(r.site, 'https://hello.com');
    assert.equal(byId(r, 'local.picture')?.status, 'fail');
    assert.equal(byId(r, 'local.noindex')?.status, 'fail');
    assert.deepEqual(byId(r, 'local.robots-share')?.items, ['Line 2: Disallow: /']);
    assert.deepEqual(byId(r, 'local.bots')?.items, ['GPTBot: HTTP 403']);
    assert.equal(byId(r, 'local.sitemap')?.items.length, 2, 'the dead page is both 404 and blocked');
    assert.match(r.addresses.find((a) => a.where === 'canonical')!.note, /This page is \/about, but the canonical says \//);
    assert.ok(r.addresses.some((a) => a.where === 'sitemap.xml (2 addresses)' && a.status === 'warn'));
    assert.ok(r.snippet.includes('https://hello.com/about') && !r.snippet.includes('localhost'), 'the tags to paste use the public address');
    assert.equal(r.image, '');
  });
});

test('a single-page app is told that bots see an empty page, and its fallback page is not taken for robots.txt', async () => {
  await serve(() => ({ body: '<!doctype html><html><head><title>App</title></head><body><div id="root"></div><script type="module" src="/main.js"></script></body></html>' }), async (origin) => {
    const r = await checkLocalSite(origin);
    assert.equal(byId(r, 'local.html')?.status, 'fail');
    assert.match(byId(r, 'local.robots')!.detail, /answers with a web page/);
    assert.equal(r.robots, null);
    assert.ok(r.bots.every((b) => b.allowed));
    assert.equal(r.site, null);
  });
});

test('a broken address is not taken for the public address of the site', async () => {
  await serve((path) => (path === '/' ? { body: `<html><head><title>Bread</title><link rel="canonical" href="https://undefined/"><meta property="og:url" content="https://example.com/"><link rel="alternate" hreflang="de" href="https://de.hello.com/"></head><body>${TEXT}</body></html>` } : undefined), async (origin) => {
    const r = await checkLocalSite(origin);
    assert.equal(r.site, null);
    assert.ok(!r.snippet.includes('undefined') && r.snippet.includes('https://your-site.com/'));
  });
});

test('a dev server that is off, or that leads to the internet, is explained', async () => {
  let gone = '';
  await serve(() => ({ status: 302, headers: { location: 'https://hello.com.invalid/' } }), async (origin) => { gone = origin; });
  await assert.rejects(checkLocalSite(gone), /Start your dev server/);
  await serve(() => ({ status: 500 }), async (origin) => { await assert.rejects(checkLocalSite(origin), /HTTP 500/); });
});

test('running sites are found, and closed ports and other services are left out', async () => {
  await serve(() => ({ body: '<title>My shop</title>' }), async (origin) => {
    await serve(() => ({ type: 'application/json', body: '{}' }), async (api) => {
      const ports = [origin, api].map((o) => Number(new URL(o).port));
      assert.deepEqual(await findLocalServers([...ports, 1]), [{ url: `${origin}/`, title: 'My shop' }]);
    });
  });
});

test('the localhost checker is translated completely in every language', () => {
  const keys = Object.keys(LOCAL_EN).sort();
  assert.deepEqual(Object.keys(LOCAL).sort(), ['ar', 'de', 'es', 'fr', 'hi', 'it', 'ja', 'ko', 'pt', 'ru', 'tr', 'ur', 'zh']);
  for (const [lang, strings] of Object.entries(LOCAL)) {
    assert.deepEqual(Object.keys(strings).sort(), keys, lang);
    for (const [key, text] of Object.entries(strings)) assert.ok(text, `${lang} ${key}`);
    // A line in the wrong place would put these in another string.
    assert.ok(strings['lc.line'].includes('{a}') && strings['lc.noindex'].includes('noindex') && strings['lc.blocked'].includes('robots.txt') && strings['lc.noRobots'].includes('robots.txt'), lang);
  }
});
