/**
 * Planted-fault benchmark: serves one page with 24 known faults on localhost, runs Lighthouse and the
 * Sightline command line against it, and records which faults each tool reports.
 *
 *   npm run build && node benchmark/planted-faults.mts [--out results.json] [--serve]
 *
 * Needs Node.js 24 (runs TypeScript directly) and Chrome. --serve only starts the site, so you can point
 * any other crawler at http://localhost:4173/ and count its findings by hand.
 *
 * A fault counts as "reported" when the tool marks a check about that fault as a problem. Lighthouse
 * insights and diagnostics that carry no score count too, as long as they list the planted item.
 */
import http from 'node:http';
import { writeFile } from 'node:fs/promises';
import { APP_JS, BLOCKING_JS, LOAVES, ROBOTS, audit, bitmap } from './lib.mts';

const PORT = 4173;
const ORIGIN = `http://localhost:${PORT}`;
const BMP = bitmap();

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Harbour Street Bakery: bread, cakes and coffee</title>
<link rel="canonical" href="${ORIGIN}/">
<link rel="alternate" hreflang="en-UK" href="${ORIGIN}/">
<link rel="alternate" hreflang="fr" href="${ORIGIN}/fr">
<meta property="og:title" content="Harbour Street Bakery">
<meta property="og:description" content="Bread baked every morning on Harbour Street, with cakes and coffee.">
<meta property="og:type" content="website">
<meta property="og:url" content="${ORIGIN}/">
<meta property="og:image" content="${ORIGIN}/missing-share-image.png">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Bakery","name":"Harbour Street Bakery",}</script>
<script src="/blocking.js"></script>
<style>
body{font:16px/1.6 system-ui,sans-serif;max-width:760px;margin:0 auto;padding:24px;color:#222}
.faint{color:#c9c9c9;background:#fff}
</style>
</head>
<body>
<h1>Harbour Street Bakery</h1>
<div id="late"></div>
<h1>Baked this morning</h1>
<p>We bake 14 kinds of bread from 4 am. The rye takes two days, because the starter is fed twice.</p>
<p class="faint">Open Tuesday to Sunday, 7 am to 3 pm. Closed on Monday.</p>
<img src="/bread.bmp" width="600" height="400">
<p><a href="/no-such-page">See the full menu</a>, or <a href="/old-1">read about the starter</a>.</p>
<p>To order a cake <a href="/cakes">click here</a>. <a href="/basket"><svg width="24" height="24" viewBox="0 0 24 24"><path d="M4 6h16l-2 12H6z"/></svg></a></p>
<form action="/order"><input type="text" name="phone"><button>Order</button></form>
<h2>All 120 loaves</h2>
<ul>${LOAVES.map((l) => `<li>${l}</li>`).join('\n')}</ul>
<script src="/app.js"></script>
</body>
</html>`;

const plain = (title: string) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}: Harbour Street Bakery</title><meta name="description" content="${title} at Harbour Street Bakery, open from Tuesday to Sunday on the harbour."></head><body><h1>${title}</h1><p>More from the bakery.</p><a href="/">Back to the bakery</a></body></html>`;

const server = http.createServer((req, res) => {
  const url = (req.url ?? '/').split('?')[0];
  const send = (type: string, body: string | Buffer, status = 200, headers: Record<string, string> = {}) => { res.writeHead(status, { 'content-type': type, ...headers }); res.end(body); };
  if (url === '/') return send('text/html; charset=utf-8', page, 200, { 'set-cookie': 'session=abc123' });
  if (url === '/blocking.js') return void setTimeout(() => send('text/javascript', BLOCKING_JS), 600);
  if (url === '/app.js') return send('text/javascript', APP_JS);
  if (url === '/bread.bmp') return send('image/bmp', BMP);
  if (url === '/robots.txt') return send('text/plain', ROBOTS);
  if (url === '/old-1') return send('text/plain', '', 301, { location: '/old-2' });
  if (url === '/old-2') return send('text/plain', '', 301, { location: '/starter' });
  if (url === '/starter') return send('text/html', plain('Our starter'));
  if (url === '/cakes') return send('text/html', plain('Cakes to order'));
  if (url === '/basket') return send('text/html', plain('Your basket'));
  if (url === '/fr') return send('text/html', plain('Boulangerie'));
  return send('text/html', plain('Not found'), 404);
});

await new Promise<void>((resolve) => server.listen(PORT, resolve));
if (process.argv.includes('--serve')) {
  console.log(`Serving the test site on ${ORIGIN}/ (Ctrl+C to stop)`);
} else {
  const r = await audit(ORIGIN);
  const count = (tool: 'lighthouse' | 'sightline') => r.faults.filter((f) => f[tool]).length;
  const result = {
    date: new Date().toISOString().slice(0, 10), total: r.faults.length,
    lighthouse: { version: r.lighthouse.version, found: count('lighthouse'), seconds: r.lighthouse.seconds, scores: r.lighthouse.scores },
    sightline: { version: r.sightline.version, found: count('sightline'), seconds: r.sightline.seconds, score: r.sightline.score },
    either: r.faults.filter((f) => f.lighthouse || f.sightline).length, faults: r.faults,
  };
  console.table(r.faults.map((f) => ({ fault: f.fault, lighthouse: f.lighthouse ?? '-', sightline: f.sightline ?? '-' })));
  console.log(`Lighthouse ${result.lighthouse.found}/${result.total} in ${result.lighthouse.seconds}s · Sightline ${result.sightline.found}/${result.total} in ${result.sightline.seconds}s · together ${result.either}/${result.total}`);
  const at = process.argv.indexOf('--out');
  if (at > 0) await writeFile(process.argv[at + 1], `${JSON.stringify(result, null, 2)}\n`);
  if (process.env.KEEP_RAW) console.log(`Raw reports: ${r.dir}\n${r.checks.filter((c) => c.status !== 'pass').map((c) => `${c.status} ${c.id}`).join('\n')}`);
  server.close();
}
