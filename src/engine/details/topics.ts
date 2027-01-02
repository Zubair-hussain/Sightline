/**
 * The tasks every language page covers. Each topic is a real CLI invocation or HTTP call;
 * languages.ts turns it into code. Add a topic here and every language gets its page.
 */
export type Shape = 'run' | 'report' | 'many' | 'http';
export type Group = 'Start' | 'Localhost' | 'Reports' | 'Audit modules' | 'Secrets' | 'Unused code' | 'Amazon' | 'Findings' | 'Many sites' | 'HTTP API';

export interface Topic {
  slug: string;
  title: string;
  group: Group;
  summary: string;
  shape: Shape;
  /** CLI arguments after the package name ('run' and 'report'), or extra options ('many'). */
  args: string[];
  /** 'report': which check status to print. */
  status?: 'fail' | 'warn';
  /** 'http': modules sent to POST /api/audit. */
  modules?: string[];
  note?: string;
}

const SITE = 'https://example.com';

const run = (group: Group, slug: string, title: string, summary: string, args: string[], note?: string): Topic =>
  ({ group, slug, title, summary, args, note, shape: 'run' });

export const MODULES: [key: string, name: string, what: string][] = [
  ['seo', 'SEO', 'titles, descriptions, headings, canonical, robots.txt, sitemap and structured data'],
  ['hreflang', 'Hreflang', 'language codes, x-default, self references and return tags'],
  ['links', 'Links', 'broken links, redirects, empty links and unsafe target=_blank'],
  ['website', 'Website health', 'HTTPS, certificate, security headers, cookies, compression and caching'],
  ['cloudflare', 'Cloudflare and DNS', 'proxying, edge caching, TLS, DNSSEC, CAA, SPF and DMARC'],
  ['security', 'Cloudflare security', 'Content-Security-Policy, email spoofing, subdomain takeover and exposed origins'],
  ['secrets', 'Exposed secrets', 'API keys, tokens and passwords in the page, scripts and source maps'],
];

const TOKEN = 'Set CLOUDFLARE_API_TOKEN to a read-only token to also review your zone settings.';
const LOCAL = 'Start your own dev server first and use its port. Without a port, `local` finds the running site itself.';
const APIFY = 'Needs your own APIFY_TOKEN in the environment. Apify bills your account for each product.';

export const TOPICS: Topic[] = [
  run('Start', 'quick-audit', 'Run your first audit', 'Audit a site and print the score and every problem found.', [SITE]),
  run('Start', 'quiet-score', 'Print only the score', 'Useful in scripts that only need the number.', [SITE, '--quiet']),
  run('Start', 'crawl-more-pages', 'Crawl more pages', 'Raise the number of pages read for site-wide SEO checks (default 15).', [SITE, '--pages', '50']),
  run('Start', 'check-more-links', 'Check more links', 'Raise the number of links that are status-checked (default 150).', [SITE, '--links', '500']),
  run('Localhost', 'localhost-check', 'Check your site on localhost', 'See the link preview, what robots.txt allows each bot and which addresses are wrong, before you deploy. Works with a dev server in any language.', ['local', '3000'], LOCAL),
  run('Localhost', 'localhost-site', 'Compare localhost with your public address', 'Check that the canonical link, og:url, sitemap and robots.txt all use the address the site will have.', ['local', 'localhost:3000/about', '--site', SITE], LOCAL),
  run('Localhost', 'localhost-json', 'Save the localhost check as JSON', 'The preview, every bot, every address and every check, for your own code.', ['local', '3000', '--json', 'localhost.json'], LOCAL),
  run('Localhost', 'localhost-ci', 'Stop a deploy when a localhost check fails', 'Start your site in CI, then exit with code 1 when something fails.', ['local', '3000', '--fail-on-found'], LOCAL),
  run('Reports', 'html-report', 'Save an HTML report', 'Write a standalone report styled like the audited site.', [SITE, '--html', 'report.html']),
  run('Reports', 'json-report', 'Save a JSON report', 'Write the full result for your own code to read.', [SITE, '--json', 'report.json']),
  run('Reports', 'html-and-json', 'Save HTML and JSON together', 'One audit, a report for people and one for programs.', [SITE, '--html', 'report.html', '--json', 'report.json']),
  run('Reports', 'test-cases-csv', 'Export test cases as CSV', 'A launch-day test plan that opens in Excel or Google Sheets.', [SITE, '--test-cases', 'tests.csv']),
  run('Reports', 'test-cases-markdown', 'Export test cases as Markdown', 'A test plan you can paste into an issue or wiki.', [SITE, '--test-cases', 'tests.md']),
  run('Reports', 'test-cases-playwright', 'Export Playwright tests', 'A TypeScript test file for Playwright, built from the audit.', [SITE, '--test-cases', 'site.spec.ts']),
  run('Reports', 'fail-under', 'Fail a build on a low score', 'Exit with code 1 when the overall score is below 80.', [SITE, '--fail-under', '80'], 'Exit codes: 0 passed, 1 below the threshold, 2 the audit could not run.'),
  ...MODULES.map(([key, name, what]) =>
    run('Audit modules', `module-${key}`, `Audit only: ${name}`, `Check ${what}.`, [SITE, '--modules', key], key === 'cloudflare' || key === 'security' ? TOKEN : undefined)),
  run('Secrets', 'secrets-website', 'Scan a website for secrets', 'Look for leaked keys in the page, its scripts, source maps and files such as /.env.', ['secrets', SITE]),
  run('Secrets', 'secrets-folder', 'Scan a folder for secrets', 'Scan local files; in a Git repository every commit is read.', ['secrets', './my-project']),
  run('Secrets', 'secrets-git-url', 'Scan a Git URL for secrets', 'Clone to a temporary folder and scan the whole history.', ['secrets', 'https://github.com/your-name/your-repo.git']),
  run('Secrets', 'secrets-current-files', 'Scan current files only', 'Skip Git history and scan what is in the folder now.', ['secrets', './my-project', '--no-history']),
  run('Secrets', 'secrets-ci', 'Fail a build when a secret is found', 'Exit with code 1 if anything is found.', ['secrets', './my-project', '--fail-on-found']),
  run('Secrets', 'secrets-json', 'Save secret findings as JSON', 'Values are masked in the file.', ['secrets', './my-project', '--json', 'secrets.json']),
  run('Secrets', 'secrets-verify', 'Check whether found keys still work', 'Ask each provider with one read-only request.', ['secrets', './my-project', '--verify', '--i-own-this'], 'Only for your own site or code: this sends each found key to its provider.'),
  run('Unused code', 'unused', 'Find unused code', 'TypeScript, JavaScript, Rust, Java and CSS that is written but never used. Writes sightline-unused.log.', ['unused', './src']),
  run('Unused code', 'unused-log', 'Choose the log file', 'Write the findings to a file you name.', ['unused', './src', '--log', 'unused.log']),
  run('Unused code', 'unused-json', 'Save unused code as JSON', 'For your own tooling.', ['unused', './src', '--json', 'unused.json']),
  run('Unused code', 'unused-ignore', 'Ignore folders', 'Leave generated or vendored code out.', ['unused', '.', '--ignore', 'vendor,generated']),
  run('Unused code', 'unused-skip-exported', 'Skip exported names', 'For libraries, where exports are used by other projects.', ['unused', './src', '--skip-exported']),
  run('Unused code', 'unused-ci', 'Fail a build on unused code', 'Exit with code 1 if anything unused is found.', ['unused', './src', '--fail-on-found']),
  run('Amazon', 'amazon-listing', 'Audit an Amazon listing', 'Read a product by its ASIN and say what to improve.', ['amazon', 'B08N5WRWNW'], APIFY),
  run('Amazon', 'amazon-marketplace', 'Audit a listing on another marketplace', 'Choose the Amazon site, here Germany.', ['amazon', 'B08N5WRWNW', '--marketplace', 'de'], APIFY),
  run('Amazon', 'amazon-json', 'Save an Amazon audit as JSON', 'Keep the result for your own code.', ['amazon', 'B08N5WRWNW', '--json', 'amazon.json'], APIFY),
  { group: 'Findings', slug: 'read-failures', title: 'Read the failed checks', summary: 'Run an audit and loop over everything that failed.', shape: 'report', args: [SITE], status: 'fail' },
  { group: 'Findings', slug: 'read-warnings', title: 'Read the warnings', summary: 'Run an audit and loop over every warning.', shape: 'report', args: [SITE], status: 'warn' },
  ...MODULES.map(([key, name]): Topic => ({
    group: 'Findings', slug: `${key}-failures`, title: `Read failed checks: ${name}`, summary: `Run only the ${name} audit and loop over what failed.`,
    shape: 'report', args: [SITE, '--modules', key], status: 'fail',
  })),
  { group: 'Many sites', slug: 'many-sites', title: 'Audit several sites', summary: 'Loop over a list of sites and collect the exit codes.', shape: 'many', args: ['--quiet'] },
  { group: 'Many sites', slug: 'many-sites-gate', title: 'Gate several sites', summary: 'Fail if any site in a list scores below 80.', shape: 'many', args: ['--quiet', '--fail-under', '80'] },
  ...([['api-all', 'every server audit', ['seo', 'hreflang', 'links', 'website', 'cloudflare', 'security']], ['api-seo', 'SEO', ['seo']], ['api-links', 'links', ['links']], ['api-website', 'website health', ['website']], ['api-security', 'security', ['security']]] as const)
    .map(([slug, what, modules]): Topic => ({
      group: 'HTTP API', slug, title: `Call your own server: ${what}`, summary: `Audit ${what} with one POST request to a Sightline server you run. No npm package needed by the caller.`,
      shape: 'http', args: [], modules: [...modules], note: 'Start your own server first: `docker run -p 3000:8080 ghcr.io/zubair-hussain/sightline:latest`, or `npm run web` in a clone of the repository. The answer is one JSON object per line; the last line holds the report.',
    })),
];
