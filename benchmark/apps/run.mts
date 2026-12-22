/**
 * The planted-fault page built as 7 apps (Go, Rust, PHP, Django, Next.js, React, Astro), each audited by
 * Lighthouse and Sightline.
 *
 *   npm run build && node benchmark/apps/run.mts [--check] [--skip-build] [--only go,rust] [--runs 3] [--out results.json]
 *
 * Needs Node.js 24, Chrome, Docker (Go, Rust and PHP) and Python with Django. Run `npm install` in nextjs, react
 * and astro first. Before any audit, the script opens each app and checks which of the 24 faults are really there:
 * some frameworks prevent a few of them, and a tool cannot miss a fault that does not exist. --check stops there.
 */
import { execFile, spawn, type ChildProcess } from 'node:child_process';
import http from 'node:http';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { APP_JS, BLOCKING_JS, FAULTS, LOAVES, ROBOTS, audit, bitmap } from '../lib.mts';

const exec = promisify(execFile);
const HERE = import.meta.dirname, SHARED = path.join(HERE, 'shared');
const flag = (name: string) => process.argv.includes(`--${name}`);
const value = (name: string) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : undefined; };

type Kind = 'docker' | 'django' | 'next' | 'static';
interface App { id: string; name: string; kind: Kind; port: number; version: () => Promise<string>; spa?: boolean }
const npmVersion = (app: string, name: string) => async () => JSON.parse(await readFile(path.join(HERE, app, 'node_modules', name, 'package.json'), 'utf8')).version as string;
const imageVersion = (image: string, args: string[], pick: RegExp) => async () => pick.exec((await exec('docker', ['run', '--rm', image, ...args])).stdout)?.[1] ?? 'unknown';
const APPS: App[] = [
  { id: 'go', name: 'Go', kind: 'docker', port: 4181, version: imageVersion('golang:alpine', ['go', 'version'], /go(\d[\d.]*)/) },
  { id: 'rust', name: 'Rust (axum)', kind: 'docker', port: 4182, version: imageVersion('rust:alpine', ['rustc', '--version'], /rustc ([\d.]+)/) },
  { id: 'php', name: 'PHP', kind: 'docker', port: 4183, version: imageVersion('php:cli-alpine', ['php', '-r', 'echo PHP_VERSION;'], /([\d.]+)/) },
  { id: 'django', name: 'Django', kind: 'django', port: 4184, version: async () => (await exec('python', ['-c', 'import django; print(django.get_version())'])).stdout.trim() },
  { id: 'nextjs', name: 'Next.js', kind: 'next', port: 4185, version: npmVersion('nextjs', 'next') },
  { id: 'react', name: 'React (Vite)', kind: 'static', port: 4186, spa: true, version: npmVersion('react', 'react') },
  { id: 'astro', name: 'Astro', kind: 'static', port: 4187, version: npmVersion('astro', 'astro') },
];
const originOf = (app: App) => `http://localhost:${app.port}`;

/** The same picture, scripts, robots.txt and texts for every app. */
async function writeShared() {
  const loaves = JSON.stringify(LOAVES);
  const put = async (dir: string, files: Record<string, string | Buffer>) => { await mkdir(path.join(HERE, dir), { recursive: true }); await Promise.all(Object.entries(files).map(([f, body]) => writeFile(path.join(HERE, dir, f), body))); };
  const pub = { 'app.js': APP_JS, 'bread.bmp': bitmap(), 'robots.txt': ROBOTS };
  await put('shared', { ...pub, 'blocking.js': BLOCKING_JS, 'loaves.json': loaves });
  await put('nextjs/public', pub); await put('nextjs/data', { 'loaves.json': loaves });
  await put('react/public', pub); await put('react/src', { 'loaves.json': loaves });
  await put('astro/public', pub); await put('astro/src', { 'loaves.json': loaves });
}

async function build(app: App) {
  const env = { ...process.env, ORIGIN: originOf(app), VITE_ORIGIN: originOf(app), PUBLIC_ORIGIN: originOf(app), NEXT_TELEMETRY_DISABLED: '1', ASTRO_TELEMETRY_DISABLED: '1' };
  const opts = { cwd: HERE, env, maxBuffer: 1 << 26 };
  if (app.kind === 'docker') await exec('docker', ['build', '-q', '-t', `bakery-${app.id}`, '-f', `${app.id}/Dockerfile`, '.'], opts);
  if (app.kind === 'next' || app.kind === 'static') await exec('npm run build', { ...opts, cwd: path.join(HERE, app.id), shell: true } as never);
}

/** Serves a folder the way a static host does. A single-page app gets index.html for every unknown address. */
function staticHost(app: App): http.Server {
  const dist = path.join(HERE, app.id, 'dist');
  const types: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.bmp': 'image/bmp', '.txt': 'text/plain' };
  const moved: Record<string, string> = { '/old-1': '/old-2', '/old-2': '/starter' };
  return http.createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', originOf(app)).pathname;
    if (moved[url]) { res.writeHead(301, { location: moved[url] }); return void res.end(); }
    if (url === '/blocking.js') return void setTimeout(() => { res.writeHead(200, { 'content-type': 'text/javascript' }); res.end(BLOCKING_JS); }, 600);
    const send = async (file: string, status: number) => {
      const full = path.resolve(dist, `./${file}`);
      if (!full.startsWith(dist + path.sep)) throw new Error('outside the site folder');
      const body = await readFile(full);
      res.writeHead(status, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream', ...(url === '/' && { 'set-cookie': 'session=abc123' }) });
      res.end(body);
    };
    try { await send(url === '/' ? 'index.html' : path.extname(url) ? url : `${url}.html`, 200); }
    catch { await (app.spa ? send('index.html', 200) : send('404.html', 404)); }
  });
}

/** Starts an app and returns the function that stops it. */
async function start(app: App): Promise<() => Promise<void>> {
  const env = { ...process.env, ORIGIN: originOf(app), PORT: String(app.port) };
  if (app.kind === 'static') {
    const server = staticHost(app);
    await new Promise<void>((resolve, reject) => server.once('error', reject).listen(app.port, resolve));
    return async () => { server.closeAllConnections(); server.close(); };
  }
  if (app.kind === 'docker') {
    const id = (await exec('docker', ['run', '-d', '--rm', '-p', `127.0.0.1:${app.port}:8080`, '-e', `ORIGIN=${originOf(app)}`, `bakery-${app.id}`])).stdout.trim();
    await ready(app);
    return async () => { await exec('docker', ['stop', '-t', '1', id]); };
  }
  const child: ChildProcess = app.kind === 'django'
    ? spawn('python', ['django/app.py'], { cwd: HERE, env, stdio: 'ignore' })
    : spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(app.port)], { cwd: path.join(HERE, 'nextjs'), env, stdio: 'ignore' });
  await ready(app);
  return async () => { child.kill(); };
}
async function ready(app: App) {
  for (let i = 0; i < 60; i++) { try { if ((await get(`${originOf(app)}/`)).status === 200) return; } catch { /* not up yet */ } await new Promise((r) => setTimeout(r, 500)); }
  throw new Error(`${app.name} did not start on port ${app.port}`);
}

interface Reply { status: number; headers: http.IncomingHttpHeaders; body: Buffer; ms: number }
/** A plain request that follows no redirects and does not unpack the body. */
const get = (url: string) => new Promise<Reply>((resolve, reject) => {
  const begin = Date.now();
  http.get(url, { headers: { 'accept-encoding': 'gzip, br', 'user-agent': 'planted-faults' } }, (res) => {
    const parts: Buffer[] = [];
    res.on('data', (d: Buffer) => parts.push(d)).on('end', () => resolve({ status: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(parts), ms: Date.now() - begin }));
  }).on('error', reject);
});

const CHROME = process.env.CHROME_PATH ?? { win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe', darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' }[process.platform as string] ?? 'google-chrome';
/** The page as a visitor's browser has it once its scripts have run. */
async function rendered(url: string): Promise<string> {
  const profile = await mkdtemp(path.join(os.tmpdir(), 'planted-chrome-'));
  return (await exec(CHROME, ['--headless=new', `--user-data-dir=${profile}`, '--virtual-time-budget=4000', '--dump-dom', url], { maxBuffer: 1 << 26 })).stdout;
}

/** Which of the 24 faults this app really has, found without either audit tool. */
async function present(app: App): Promise<{ ids: string[]; serverHtml: string }> {
  const o = originOf(app), at = (p: string) => get(`${o}${p}`);
  const [home, dom, missing, blocking, photo, robots, sitemap, old1, old2] = [await at('/'), await rendered(`${o}/`), await rendered(`${o}/no-such-page`), await at('/blocking.js'), await at('/bread.bmp'), await at('/robots.txt'), await at('/sitemap.xml'), await at('/old-1'), await at('/old-2')];
  const missingStatus = (await at('/no-such-page')).status;
  const share = /property="og:image" content="([^"]+)"/.exec(dom)?.[1];
  const shareReply = share ? await get(share) : undefined;
  const styles = dom + (await Promise.all([...dom.matchAll(/<link[^>]+rel="stylesheet"[^>]*>/g)].map(async (m) => { const href = /href="([^"]+)"/.exec(m[0])![1]; const r = await fetch(new URL(href, o)); return r.text(); }))).join('');
  const ldJson = [...dom.matchAll(/<script[^>]+application\/ld\+json[^>]*>(.*?)<\/script>/gs)].map((m) => m[1]);
  const broken = (json: string) => { try { JSON.parse(json); return false; } catch { return true; } };
  const cookie = String(home.headers['set-cookie'] ?? '');
  const appScript = /<script[^>]+src="\/app\.js"/.test(dom) && (await (await fetch(`${o}/app.js`)).text()) === APP_JS;
  const blockingTag = /<script[^>]+src="\/blocking\.js"[^>]*>/.exec(dom)?.[0] ?? '';
  const redirects = (r: Reply, to: string) => r.status >= 301 && r.status <= 308 && new URL(r.headers.location ?? '', o).pathname === to;
  const test: Record<string, boolean> = {
    description: !/<meta[^>]+name="description"/.test(dom),
    h1: (dom.match(/<h1[\s>]/g)?.length ?? 0) > 1,
    jsonld: ldJson.length > 0 && ldJson.every(broken),
    robots: robots.status === 200 && robots.body.includes('Disalow'),
    sitemap: !/<urlset|<sitemapindex/.test(sitemap.body.toString()),
    ogimage: Boolean(shareReply) && !(shareReply!.status === 200 && /^image\//.test(shareReply!.headers['content-type'] ?? '')),
    hreflang: /hreflang="en-UK"/i.test(dom),
    broken: /href="\/no-such-page"/.test(dom) && (missingStatus === 404 || /<h1[^>]*>Not found/.test(missing)),
    chain: /href="\/old-1"/.test(dom) && redirects(old1, '/old-2') && redirects(old2, '/starter'),
    generic: />click here<\/a>/.test(dom),
    emptylink: /<a href="\/basket"><svg[^>]*>.*?<\/svg><\/a>/s.test(dom),
    csp: !home.headers['content-security-policy'] && !/http-equiv="content-security-policy"/i.test(dom),
    cookie: /session=abc123/.test(cookie) && !/secure|samesite/i.test(cookie),
    key: appScript,
    contrast: /class="faint"/.test(dom) && /\.faint\s*\{[^}]*#c9c9c9/.test(styles),
    alt: /<img(?![^>]*\balt=)[^>]*src="\/bread\.bmp"/.test(dom),
    label: /<input(?![^>]*aria-label)[^>]*name="phone"/.test(dom) && !/<label/.test(dom),
    viewport: !/<meta[^>]+name="viewport"/.test(dom),
    image: photo.status === 200 && photo.body.length > 6_000_000,
    unusedjs: appScript, longtask: appScript, shift: appScript && /id="late"/.test(dom),
    blocking: Boolean(blockingTag) && !/async|defer/.test(blockingTag) && blocking.ms >= 590,
    compression: !home.headers['content-encoding'],
  };
  const unknown = FAULTS.filter((f) => !(f.id in test));
  if (unknown.length) throw new Error(`No check for: ${unknown.map((f) => f.id)}`);
  return { ids: FAULTS.filter((f) => test[f.id]).map((f) => f.id), serverHtml: (await (await fetch(`${o}/`)).text()) };
}

const only = value('only')?.split(',');
const apps = APPS.filter((a) => !only || only.includes(a.id));
await writeShared();
if (!flag('skip-build')) {
  const failed = (await Promise.allSettled(apps.map(async (a) => { const t = Date.now(); await build(a); console.log(`built ${a.name} in ${Math.round((Date.now() - t) / 1000)}s`); })))
    .flatMap((r, i) => r.status === 'rejected' ? [`${apps[i].name}: ${String(r.reason.stderr || r.reason.stdout || r.reason).slice(-1500)}`] : []);
  if (failed.length) { console.error(failed.join('\n\n')); process.exit(1); }
}

const results = [];
for (const app of apps) {
  const stop = await start(app);
  try {
    const { ids, serverHtml } = await present(app);
    const absent = FAULTS.filter((f) => !ids.includes(f.id)).map((f) => f.id);
    const inServerHtml = /<h1/.test(serverHtml);
    console.log(`${app.name}: ${ids.length} of ${FAULTS.length} faults present${absent.length ? `, not present: ${absent}` : ''}${inServerHtml ? '' : ', page content is built in the browser'}`);
    if (flag('check')) continue;
    const runs = [];
    for (let i = 0; i < Number(value('runs') ?? 1); i++) runs.push(await audit(originOf(app)));
    const hits = (r: (typeof runs)[number], tool: 'lighthouse' | 'sightline') => r.faults.filter((f) => f[tool] && ids.includes(f.id)).map((f) => f.id);
    const last = runs.at(-1)!;
    const stable = new Set(runs.map((r) => JSON.stringify([hits(r, 'lighthouse'), hits(r, 'sightline')]))).size === 1;
    const lighthouse = hits(last, 'lighthouse'), sightline = hits(last, 'sightline');
    results.push({ id: app.id, name: app.name, version: await app.version(), present: ids.length, absent, serverRendered: inServerHtml, stable,
      lighthouse: { found: lighthouse.length, ids: lighthouse, scores: last.lighthouse.scores }, sightline: { found: sightline.length, ids: sightline, score: last.sightline.score },
      either: new Set([...lighthouse, ...sightline]).size });
    console.log(`  Lighthouse ${lighthouse.length} · Sightline ${sightline.length} · together ${results.at(-1)!.either}${stable ? '' : ' · RUNS DIFFER'}`);
    if (process.env.KEEP_RAW) { console.log(`  raw: ${last.dir}`); }
  } finally { await stop(); }
}
if (value('out')) await writeFile(value('out')!, `${JSON.stringify({ date: new Date().toISOString().slice(0, 10), total: FAULTS.length, runs: Number(value('runs') ?? 1), apps: results }, null, 2)}\n`);
