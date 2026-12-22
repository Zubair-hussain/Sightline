/** The planted-fault test shared by planted-faults.mts (one page) and apps/run.mts (the same page built 7 ways). */
import { spawn } from 'node:child_process';
import { mkdtemp, readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

// A made-up key in the real format of an AWS access key id (letters and 2 to 7 only). Built from parts so that code scanners ignore this file.
const FAKE_KEY = ['AK', 'IA', 'Q7ZT', 'M4XW', 'P2LN', 'V6KD'].join('');

/** Enough real text (about 25 KB) for compression to matter. */
export const LOAVES = Array.from({ length: 120 }, (_, i) => `Loaf ${i + 1}: ${['rye', 'spelt', 'wheat', 'oat'][i % 4]} flour, ${60 + (i % 20)}% water, proved for ${8 + (i % 30)} hours and baked at ${210 + (i % 5) * 10} degrees. Costs ${(3 + (i % 9) * 0.35).toFixed(2)} pounds and keeps for ${2 + (i % 4)} days.`);

export const BLOCKING_JS = '/* loads before the page can draw */';
export const ROBOTS = 'User-agent: *\nAllow: /\nDisalow /private\n';

/** A 1800 x 1200 uncompressed picture (6.5 MB) shown at 600 x 400. */
export function bitmap(): Buffer {
  const w = 1800, h = 1200, size = w * h * 3;
  const b = Buffer.alloc(54 + size);
  b.write('BM'); b.writeUInt32LE(54 + size, 2); b.writeUInt32LE(54, 10); b.writeUInt32LE(40, 14);
  b.writeInt32LE(w, 18); b.writeInt32LE(h, 22); b.writeUInt16LE(1, 26); b.writeUInt16LE(24, 28); b.writeUInt32LE(size, 34);
  for (let i = 0; i < w * h; i++) { const y = (i / w) | 0; b[54 + i * 3] = 60 + (y % 80); b[55 + i * 3] = 120 + (i % 60); b[56 + i * 3] = 190; }
  return b;
}
/** 260 KB of functions that nothing calls. */
const UNUSED = Array.from({ length: 2500 }, (_, i) => `function neverCalled${i}(a,b){const total=a*${i}+b;return total>${i}?"over limit ${i}":"under limit ${i}"}`).join('\n');
export const APP_JS = `const config={region:"eu-west-1",accessKeyId:"${FAKE_KEY}"};
${UNUSED}
const until=performance.now()+400;while(performance.now()<until){}
setTimeout(()=>{const d=document.getElementById("late");d.style.height="320px";d.style.background="#f4e3c1";d.textContent="Today only: two loaves for the price of one"},1200);`;


interface LhAudit { score: number | null; scoreDisplayMode: string; details?: { items?: unknown[] } }
export interface SlCheck { id: string; status: string; detail?: string; items?: string[] }
export interface Fault { id: string; group: 'Search' | 'Links' | 'Security' | 'Speed' | 'Accessibility'; fault: string; lh: string[]; sl: string[]; about?: RegExp }

/** Each fault, with the checks in each tool that are about it. An empty list means the tool has no such check.
 * `about` is text the finding must contain, where the same check can also fail for another reason. */
export const FAULTS: Fault[] = [
  { id: 'description', group: 'Search', fault: 'No meta description', lh: ['meta-description'], sl: ['seo.description'] },
  { id: 'h1', group: 'Search', fault: 'Two H1 headings', lh: [], sl: ['seo.h1'], about: /^[2-9]\d* <h1>/ },
  { id: 'jsonld', group: 'Search', fault: 'Broken JSON-LD (trailing comma)', lh: [], sl: ['seo.schema'], about: /fail to parse/ },
  { id: 'robots', group: 'Search', fault: 'Typo in robots.txt', lh: ['robots-txt'], sl: ['seo.robots'] },
  { id: 'sitemap', group: 'Search', fault: 'No XML sitemap', lh: [], sl: ['seo.sitemap'] },
  { id: 'ogimage', group: 'Search', fault: 'Share image returns 404', lh: [], sl: ['seo.og-image-reach'] },
  { id: 'hreflang', group: 'Search', fault: 'Invalid hreflang code (en-UK)', lh: ['hreflang'], sl: ['hreflang.codes'] },
  { id: 'broken', group: 'Links', fault: 'Link to a page that returns 404', lh: [], sl: ['links.broken-internal'] },
  { id: 'chain', group: 'Links', fault: 'Two redirects in a row', lh: [], sl: ['links.chains'] },
  { id: 'generic', group: 'Links', fault: '"Click here" as link text', lh: ['link-text'], sl: ['links.generic'] },
  { id: 'emptylink', group: 'Links', fault: 'Icon link with no text', lh: ['link-name'], sl: ['links.text'], about: /\/basket/ },
  { id: 'csp', group: 'Security', fault: 'No Content-Security-Policy', lh: ['csp-xss'], sl: ['web.h.content-security-policy'] },
  { id: 'cookie', group: 'Security', fault: 'Session cookie without Secure or SameSite', lh: [], sl: ['web.cookies'] },
  { id: 'key', group: 'Security', fault: 'Cloud access key left in a script', lh: [], sl: ['secrets'] },
  { id: 'contrast', group: 'Accessibility', fault: 'Pale grey text on white', lh: ['color-contrast'], sl: [] },
  { id: 'alt', group: 'Accessibility', fault: 'Photo with no alt text', lh: ['image-alt'], sl: ['seo.alt'], about: /bread\.bmp/ },
  { id: 'label', group: 'Accessibility', fault: 'Form field with no label', lh: ['label'], sl: ['web.a11y-labels'] },
  { id: 'viewport', group: 'Accessibility', fault: 'No mobile viewport tag', lh: ['viewport', 'viewport-insight', 'meta-viewport'], sl: [] },
  { id: 'image', group: 'Speed', fault: '6.5 MB uncompressed photo', lh: ['image-delivery-insight', 'uses-responsive-images', 'modern-image-formats', 'total-byte-weight'], sl: ['web.img-format'], about: /bread\.bmp/ },
  { id: 'unusedjs', group: 'Speed', fault: '260 KB of JavaScript that never runs', lh: ['unused-javascript'], sl: [], about: /\/app\.js/ },
  { id: 'blocking', group: 'Speed', fault: 'Slow script that blocks the first paint', lh: ['render-blocking-insight', 'render-blocking-resources'], sl: ['web.blocking'], about: /\/blocking\.js/ },
  { id: 'longtask', group: 'Speed', fault: 'Script that freezes the page for 400 ms', lh: ['long-tasks', 'bootup-time'], sl: [], about: /\/app\.js/ },
  { id: 'shift', group: 'Speed', fault: 'Banner that pushes the page down', lh: ['cumulative-layout-shift', 'cls-culprits-insight', 'layout-shifts'], sl: [] },
  { id: 'compression', group: 'Speed', fault: 'Page sent without compression', lh: ['uses-text-compression', 'document-latency-insight'], sl: ['web.compression'] },
];

/** Runs a command, returns its output and how long it took. Never rejects: a tool may exit non-zero on findings. */
export function run(command: string, args: string[]): Promise<{ out: string; ms: number }> {
  return new Promise((resolve) => {
    const start = Date.now();
    const child = spawn(command, args, { shell: command === 'npx' });
    let out = '';
    child.stdout.on('data', (d) => { out += d; }); child.stderr.on('data', (d) => { out += d; });
    child.on('close', () => resolve({ out, ms: Date.now() - start }));
  });
}

/** Audits one address with Lighthouse, then Sightline. One tool at a time, so neither slows the other down. */
export async function audit(origin: string) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'planted-'));
  const lhFile = path.join(dir, 'lighthouse.json'), slFile = path.join(dir, 'sightline.json'), keyFile = path.join(dir, 'secrets.json');
  const cli = path.join(import.meta.dirname, '../out/cli/sightline.js');
  const lhRun = await run('npx', ['-y', 'lighthouse@latest', `${origin}/`, '--quiet', '--chrome-flags="--headless=new"', '--output=json', `--output-path="${lhFile}"`]);
  const slRun = await run(process.execPath, [cli, `${origin}/`, '--modules', 'seo,hreflang,links,website', '--json', slFile]);
  const keyRun = await run(process.execPath, [cli, 'secrets', `${origin}/`, '--json', keyFile]);

  const lh = JSON.parse(await readFile(lhFile, 'utf8').catch(() => { throw new Error(`Lighthouse failed:\n${lhRun.out}`); })) as { lighthouseVersion: string; runtimeError?: { code: string }; audits: Record<string, LhAudit>; categories: Record<string, { score: number }> };
  if (lh.runtimeError) throw new Error(`Lighthouse could not load ${origin}: ${lh.runtimeError.code}`);
  const sl = JSON.parse(await readFile(slFile, 'utf8').catch(() => { throw new Error(`Sightline failed:\n${slRun.out}`); })) as { version: string; score: number; categories: Record<string, { score: number; checks: SlCheck[] }> };
  const checks = Object.values(sl.categories).flatMap((c) => c.checks);
  const keys = await readFile(keyFile, 'utf8').catch(() => '');
  const keyFound = /aws/i.test(keys) && /"findings":\s*\[\s*\{/.test(keys);

  const lhHit = (id: string, about?: RegExp) => { const a = lh.audits[id]; return Boolean(a) && (!about || about.test(JSON.stringify(a.details ?? ''))) && a.scoreDisplayMode !== 'notApplicable' && (a.scoreDisplayMode === 'informative' ? Boolean(a.details?.items?.length) : a.score !== null && a.score < 0.9); };
  const slHit = (id: string, about?: RegExp) => id === 'secrets' ? keyFound : checks.some((c) => c.id === id && (!about || about.test([c.detail, ...(c.items ?? [])].join('\n'))) && (c.status === 'fail' || c.status === 'warn'));
  const faults = FAULTS.map((f) => ({ id: f.id, group: f.group, fault: f.fault, lighthouse: f.lh.find((id) => lhHit(id, f.about)) ?? null, sightline: f.sl.find((id) => slHit(id, f.about)) ?? null }));
  return {
    dir, checks, faults,
    lighthouse: { version: lh.lighthouseVersion, seconds: Math.round(lhRun.ms / 1000), scores: Object.fromEntries(Object.entries(lh.categories).map(([k, c]) => [k, Math.round(c.score * 100)])) },
    sightline: { version: sl.version, seconds: Math.round((slRun.ms + keyRun.ms) / 1000), score: sl.score },
  };
}
