#!/usr/bin/env node
import * as fs from 'node:fs/promises';
import { runAudit, VERSION, BROWSER_MODULES } from '../engine';
import { FEEDBACK_KINDS, feedbackUrl, type FeedbackKind } from '../engine/feedback';
import { renderHtmlReport, CATEGORY_NAMES } from '../engine/report-html';
import { testCasesToCsv, testCasesToMarkdown, testCasesToPlaywright } from '../engine/testcases';
import { formatSecretsText, isGitUrl, scanLocalTarget, type LocalScanResult } from '../engine/secrets/local';
import { findUnusedCode, formatUnusedLog } from '../engine/unused-code';
import { checkLocalSite, findLocalServers } from '../engine/local-check';
import { describeLocation, type SecretFinding } from '../engine/secrets/scan';
import { detailsText } from '../engine/details';
import { parseAmazonProduct, readAmazonRun, startAmazonRun, type AmazonEnv } from '../engine/intelligence';

const HELP = `
Sightline ${VERSION} — website audit from the command line

Usage
  sightline <url> [options]
  sightline local [port | address] [--site <public address>] [--json <file>] [--fail-on-found]
                                        check link previews, robots.txt and addresses on localhost
  sightline details [language] [task]   how to use Sightline from your language (also: /details)
  sightline secrets <url | folder | repository | git-url> [secrets options]
  sightline amazon <product link | ASIN> [--marketplace <de>] [--json <file>]
  sightline feedback "<message>" [--kind bug|wrong|idea|question] [--check <name>] [--site <url>]
  sightline unused [folder] [--log <file>] [--json <file>] [--ignore <names>] [--skip-exported] [--fail-on-found]

Options
  --modules <list>     Comma list: seo,hreflang,links,website,cloudflare,security  (default: all)
  --pages <n>          Pages to crawl for site-wide SEO checks (default 15)
  --links <n>          Maximum links to status-check (default 150)
  --json <file>        Write the full report as JSON
  --html <file>        Write a standalone HTML report (styled like the audited site)
  --test-cases <file>  Write the launch-day test plan: .csv (Excel), .md, or .spec.ts (Playwright)
  --fail-under <n>     Exit with code 1 when the overall score is below n (for CI)
  --quiet              Only print the final score
  -h, --help           Show this help

Localhost options
  --site <address>     The public address the site will have, to compare every address with
  --json <file>        Write the result as JSON
  --fail-on-found      Exit with code 1 when a check fails (for CI)

Secrets options
  --json <file>        Write the findings as JSON (values are masked)
  --fail-on-found      Exit with code 1 when any secret is found (for CI)
  --verify             Ask each provider whether found keys still work (read-only).
                       Only for your own site or code: requires --i-own-this
  --only-verified      With --verify, report only keys confirmed live
  --no-history         For a local repository, scan the current files instead of every commit

Environment
  CLOUDFLARE_API_TOKEN Read-only API token to review Cloudflare zone settings
  APIFY_TOKEN          Your Apify token, for "sightline amazon" (Apify bills your account per product)

Performance, Lighthouse, code coverage, iPhone/iPad and memory-leak audits need a browser
engine and run in the desktop app (or via its MCP server).

Website and free tools: https://sightaud.com
`;

const c = {
  bold: (s: string) => `\x1b[1m${s}\x1b[0m`,
  dim: (s: string) => `\x1b[2m${s}\x1b[0m`,
  green: (s: string) => `\x1b[32m${s}\x1b[0m`,
  yellow: (s: string) => `\x1b[33m${s}\x1b[0m`,
  red: (s: string) => `\x1b[31m${s}\x1b[0m`,
  blue: (s: string) => `\x1b[34m${s}\x1b[0m`,
};
const ICON: Record<SL.Status, string> = { pass: c.green('✓'), warn: c.yellow('!'), fail: c.red('✗'), info: c.dim('i') };
const color = (n: number | null) => (n == null ? c.dim('—') : n >= 90 ? c.green(String(n)) : n >= 50 ? c.yellow(String(n)) : c.red(String(n)));

/** Prints a filled-in GitHub issue link. The user opens and posts it, so nothing is sent from here. */
function runFeedback(message: string, args: Record<string, string | boolean>): void {
  const kind = (typeof args.kind === 'string' ? args.kind : 'bug') as FeedbackKind;
  if (!message.trim()) throw new Error('Write your message in quotes, for example: sightline feedback "The links check stops halfway"');
  if (!FEEDBACK_KINDS.includes(kind)) throw new Error(`--kind must be one of: ${FEEDBACK_KINDS.join(', ')}`);
  const text = (v: string | boolean | undefined) => (typeof v === 'string' ? v : undefined);
  const url = feedbackUrl({ kind, message, source: 'Command line', version: VERSION, check: text(args.check), site: text(args.site) });
  if (!url) throw new Error('This message is too long to pass on. Please shorten it.');
  console.log(`\n  Open this link to check your feedback and post it on GitHub. It will be public:\n\n  ${url}\n`);
}

function parseArgs(argv: string[]) {
  const args: Record<string, string | boolean> = {};
  const positional: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h' || a === '--help') args.help = true;
    else if (['--quiet', '--skip-exported', '--verify', '--i-own-this', '--fail-on-found', '--only-verified', '--no-history'].includes(a)) args[a.slice(2)] = true;
    else if (a.startsWith('--')) args[a.slice(2)] = argv[++i] ?? '';
    else positional.push(a);
  }
  return { args, positional };
}

async function main(): Promise<void> {
  const { args, positional } = parseArgs(process.argv.slice(2));
  // "/details" works too; Git Bash on Windows turns it into a path such as C:/Program Files/Git/details.
  if (/^([a-z]:.*)?\/?details$/i.test(positional[0] ?? '') && !args.help) { console.log(detailsText(positional[1], positional[2])); return; }
  if (args.help || !positional[0]) { console.log(HELP); process.exit(args.help ? 0 : 1); }
  if (positional[0] === 'feedback') return runFeedback(positional.slice(1).join(' '), args);
  if (positional[0] === 'local') return runLocal(positional[1], args);
  if (positional[0] === 'secrets') return runSecrets(positional[1], args);
  if (positional[0] === 'amazon') return runAmazon(positional[1], args);
  if (positional[0] === 'unused') return runUnused(positional[1] ?? '.', args);
  const quiet = Boolean(args.quiet);
  const modules = (typeof args.modules === 'string' ? args.modules.split(',') : ['seo', 'hreflang', 'links', 'website', 'cloudflare', 'security'])
    .map((m) => m.trim()).filter((m) => !BROWSER_MODULES.includes(m as SL.CategoryKey)) as SL.CategoryKey[];

  let last = '';
  const report = await runAudit(
    {
      url: positional[0],
      modules,
      maxPages: args.pages ? Number(args.pages) : undefined,
      maxLinks: args.links ? Number(args.links) : undefined,
      cloudflareToken: process.env.CLOUDFLARE_API_TOKEN,
    },
    null,
    (p) => {
      if (quiet || !process.stderr.isTTY) return;
      const line = `  ${c.dim(`${String(p.pct).padStart(3)}%`)} ${p.step}`.slice(0, (process.stderr.columns || 100) - 1);
      if (line !== last) { process.stderr.write(`\r\x1b[K${line}`); last = line; }
    },
  );
  if (!quiet && process.stderr.isTTY) process.stderr.write('\r\x1b[K');

  if (!quiet) {
    console.log(`\n  ${c.bold('Sightline')} ${c.dim(VERSION)}  ${c.blue(report.finalUrl)}`);
    console.log(`  ${c.dim(`${(report.durationMs / 1000).toFixed(1)} s · HTTP ${report.meta.status}`)}\n`);
    for (const cat of Object.values(report.categories)) {
      if (!cat) continue;
      console.log(`  ${c.bold(CATEGORY_NAMES[cat.key].padEnd(20))} ${color(cat.score)}   ${c.dim(`${cat.summary.pass} pass · ${cat.summary.warn} warn · ${cat.summary.fail} fail`)}`);
      for (const ch of cat.checks.filter((x) => x.status === 'fail' || x.status === 'warn')) {
        console.log(`    ${ICON[ch.status]} ${ch.title} ${c.dim('— ' + ch.detail)}`);
      }
      console.log('');
    }
  }
  console.log(`  ${c.bold('Overall score')}  ${color(report.score)}\n`);

  if (typeof args.json === 'string') await fs.writeFile(args.json, JSON.stringify(report, null, 2));
  if (typeof args.html === 'string') await fs.writeFile(args.html, renderHtmlReport(report));
  if (typeof args['test-cases'] === 'string') {
    const f = args['test-cases'];
    const cases = report.testCases ?? [];
    await fs.writeFile(f, f.endsWith('.csv') ? testCasesToCsv(cases) : f.endsWith('.ts') ? testCasesToPlaywright(report) : testCasesToMarkdown(cases, report));
  }
  if (args['fail-under'] && (report.score ?? 0) < Number(args['fail-under'])) process.exit(1);
}

/** sightline unused [folder]: code that is written but never used (TypeScript, JavaScript, Rust, Java, CSS). */
async function runUnused(folder: string, args: Record<string, string | boolean>): Promise<void> {
  const report = await findUnusedCode(folder, {
    ignore: typeof args.ignore === 'string' ? args.ignore.split(',').map((s) => s.trim()).filter(Boolean) : [],
    skipExported: args['skip-exported'] === true,
    onProgress: (s) => { if (process.stderr.isTTY) process.stderr.write(`\r\x1b[K  ${c.dim(s)}`.slice(0, (process.stderr.columns || 100) - 1)); },
  });
  if (process.stderr.isTTY) process.stderr.write('\r\x1b[K');
  const logFile = typeof args.log === 'string' && args.log ? args.log : 'sightline-unused.log';
  await fs.writeFile(logFile, formatUnusedLog(report));
  if (typeof args.json === 'string' && args.json) await fs.writeFile(args.json, JSON.stringify(report, null, 2));
  const n = report.findings.length;
  console.log(`\n  ${c.bold('Unused code')}  ${n ? c.yellow(String(n)) : c.green('0')} found in ${report.scanned.files} files ${c.dim(`(${(report.durationMs / 1000).toFixed(1)} s)`)}`);
  for (const f of report.findings.slice(0, 15)) console.log(`    ${c.dim(`${f.file}:${f.line}`)}  ${f.kind} ${f.name}${f.exported ? c.dim('  [exported]') : ''}`);
  if (n > 15) console.log(c.dim(`    … and ${n - 15} more in the log`));
  console.log(`\n  ${c.dim('Full log:')} ${logFile}\n`);
  if (args['fail-on-found'] === true && n > 0) process.exit(1);
}

/** sightline amazon <product>: audits one Amazon listing through the caller's own Apify account. */
async function runAmazon(target: string | undefined, args: Record<string, string | boolean>): Promise<void> {
  const product = parseAmazonProduct(target ?? '', typeof args.marketplace === 'string' ? args.marketplace : 'com');
  const env = process.env as AmazonEnv;
  const runId = await startAmazonRun(product, env);
  if (!args.quiet) console.error(`  ${c.dim(`Reading ${product.url} through Apify (run ${runId})`)}`);
  // Apify stops the run itself after three minutes; this only avoids waiting forever.
  for (let tries = 0; tries < 10; tries++) {
    const r = await readAmazonRun(runId, env, 25);
    if (r.status === 'running') continue;
    const { listing, checks, score, note } = r.report;
    if (typeof args.json === 'string') await fs.writeFile(args.json, JSON.stringify(r.report, null, 2));
    console.log(`\n  ${c.bold(listing.title || product.asin)}\n  ${c.dim(product.url)}\n`);
    for (const ch of checks) console.log(`    ${ICON[ch.status]} ${ch.title} ${c.dim(`— ${ch.detail}`)}${ch.fix ? `\n        ${ch.fix}` : ''}`);
    console.log(`\n  ${c.bold('Listing score')}  ${color(score)}\n  ${c.dim(note)}\n`);
    return;
  }
  throw new Error(`Apify is still working on run ${runId}. Try again in a few minutes.`);
}

/** sightline local [address]: a site on this computer, as bots and link previews will read it. */
async function runLocal(target: string | undefined, args: Record<string, string | boolean>): Promise<void> {
  if (!target) {
    const running = await findLocalServers();
    if (running.length !== 1) {
      const list = running.map((s) => `\n    ${s.url}  ${s.title}`).join('');
      throw new Error(running.length ? `Several sites are running. Choose one, for example: sightline local ${new URL(running[0].url).port || '80'}${list}` : 'No running site found. Start your dev server, or name its port: sightline local 3000');
    }
    target = running[0].url;
  }
  const r = await checkLocalSite(target, { site: typeof args.site === 'string' ? args.site : undefined });
  if (typeof args.json === 'string' && args.json) await fs.writeFile(args.json, JSON.stringify(r, null, 2));
  if (!args.quiet) {
    console.log(`\n  ${c.bold('Sightline localhost')} ${c.dim(VERSION)}  ${c.blue(r.url)}`);
    console.log(`  ${c.dim(`Public address: ${r.site ?? 'not known yet, add --site https://hello.com'}`)}\n`);
    console.log(`  ${c.bold('Link preview')}\n    ${r.title || c.dim('(no title)')}\n    ${c.dim(r.description || '(no description)')}\n    ${r.picture ? `${r.picture.address} ${c.dim(r.picture.width ? `${r.picture.width}×${r.picture.height}` : '')}` : c.dim('(no picture)')}\n`);
    console.log(`  ${c.bold('What each bot gets')}`);
    for (const b of r.bots) {
      const state = !b.allowed ? c.red(`blocked by robots.txt, line ${b.line} (${b.rule})`) : b.status !== 200 ? c.red(b.status ? `HTTP ${b.status}` : 'no answer') : b.noindex && b.kind === 'search' ? c.red('noindex') : c.green('reads the page');
      console.log(`    ${b.name.padEnd(16)} ${state}`);
    }
    console.log('');
    for (const ch of r.checks.filter((x) => x.status !== 'pass')) {
      console.log(`  ${ICON[ch.status]} ${c.bold(ch.title)} ${c.dim(`— ${ch.detail}`)}`);
      for (const item of ch.items.slice(0, 12)) console.log(`      ${item}`);
      if (ch.fix) console.log(`      ${c.dim('Fix:')} ${ch.fix}`);
    }
  }
  console.log(`\n  ${c.bold('Score')}  ${color(r.score)}\n`);
  if (args['fail-on-found'] === true && r.checks.some((x) => x.status === 'fail')) process.exit(1);
}

const SEV = { critical: c.red, high: c.red, medium: c.yellow, low: c.dim } as const;

/** sightline secrets <target>: a website, folder, local repository (history) or Git URL. */
async function runSecrets(target: string | undefined, args: Record<string, string | boolean>): Promise<void> {
  if (!target) { console.log(HELP); process.exit(1); }
  const verify = args.verify === true;
  if (verify && args['i-own-this'] !== true) throw new Error('--verify contacts each provider with the found key. Add --i-own-this to confirm the site or code is yours.');
  const progress = (s: string) => { if (process.stderr.isTTY) process.stderr.write(`\r\x1b[K  ${c.dim(s)}`.slice(0, (process.stderr.columns || 100) - 1)); };

  let result: LocalScanResult;
  if (/^https?:\/\//i.test(target) && !isGitUrl(target) || /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$)/i.test(target) && !(await fs.stat(target).then(() => true, () => false))) {
    const report = await runAudit({ url: target, modules: ['secrets'], verifySecrets: verify }, null, (p) => progress(p.step));
    const cat = report.categories.secrets as SL.Category<{ findings: SecretFinding[]; scanned: { pages: number; scripts: number; sourceMaps: number; bytes: number }; verification: 'on' | 'off'; exposedFiles: string[] }> | undefined;
    if (!cat || cat.error) throw new Error(cat?.error ?? 'The secrets scan did not run.');
    result = { target: report.finalUrl, kind: 'folder', findings: cat.data.findings, scanned: { files: cat.data.scanned.scripts + cat.data.scanned.sourceMaps + 1, commits: 0, bytes: cat.data.scanned.bytes }, verification: cat.data.verification };
    for (const f of cat.data.exposedFiles) console.error(`  ${c.red('✗')} Publicly downloadable: ${f}`);
  } else {
    const opts = { verify, onProgress: progress };
    result = args['no-history'] === true ? await (await import('../engine/secrets/local')).scanFolder(target, opts) : await scanLocalTarget(target, opts);
  }
  if (process.stderr.isTTY) process.stderr.write('\r\x1b[K');

  if (args['only-verified'] === true) result = { ...result, findings: result.findings.filter((f) => f.verified === 'verified') };
  if (typeof args.json === 'string') await fs.writeFile(args.json, JSON.stringify(result, null, 2));
  if (!args.quiet) {
    console.log(`
  ${c.bold('Sightline secrets')} ${c.dim(VERSION)}  ${c.blue(result.target)}`);
    console.log(`  ${c.dim(`${result.kind === 'git' ? `${result.scanned.commits} commits` : `${result.scanned.files} files`} · ${(result.scanned.bytes / 1048576).toFixed(1)} MB · verification ${result.verification}`)}
`);
    for (const f of result.findings) {
      const live = f.verified === 'verified' ? c.red(' CONFIRMED LIVE') : f.verified === 'invalid' ? c.dim(' (no longer works)') : '';
      console.log(`  ${SEV[f.severity](f.severity.toUpperCase().padEnd(8))} ${f.name}  ${c.bold(f.masked)}${live}`);
      console.log(`           ${c.dim(describeLocation(f.location) + (f.alsoAt.length ? ` (+${f.alsoAt.length} more)` : ''))}`);
    }
    console.log(result.findings.length ? `
  ${c.red(`${result.findings.length} secret(s) found.`)} Rotate each one, then remove it from the code.
` : `  ${c.green('No secrets found.')}
`);
  } else console.log(formatSecretsText(result));
  if (args['fail-on-found'] === true && result.findings.length) process.exit(1);
}

main().catch((err: Error) => { console.error(c.red(`\n  Error: ${err.message}\n`)); process.exit(2); });
