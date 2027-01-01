/* Compares what every server runs with what is in main (SERVERS), starts the deploy of a server that is behind and keeps
   one GitHub issue up to date while something is wrong.  node deploy/gitops/check.ts [--fix]   (without --fix it only reports) */
import { execFileSync } from 'node:child_process';
import * as fs from 'node:fs';

export interface Server { name: string; host: string; version: string; paths: string[]; workflow?: string; optional?: boolean }
export type State = 'in sync' | 'deploying' | 'behind' | 'not answering' | 'unknown';
export interface Row extends Server { state: State; running: string; wanted: string }

/** Every server, where it says what it runs, and the files it is built from: the same list as in its deploy workflow. */
export const SERVERS: Server[] = [
  { name: 'Website and router', host: 'Cloudflare', version: 'https://sightaud.com/healthz', workflow: 'cloudflare.yml',
    paths: ['web/**', 'renderer/**', 'src/og/**', 'deploy/cloudflare/**', 'llms.txt', '.github/workflows/cloudflare.yml'] },
  { name: 'Audit API', host: 'Netlify', version: 'https://sightline-api.netlify.app/healthz', workflow: 'netlify.yml',
    paths: ['web/**', 'src/engine/**', 'src/og/**', 'renderer/**', 'types/**', 'package*.json', 'netlify.toml', '.github/workflows/netlify.yml'] },
  { name: 'Audit API 1', host: 'Vercel', version: 'https://sightline-api-1.vercel.app/healthz',
    paths: ['web/**', 'src/engine/**', 'renderer/**', 'types/**', 'package*.json'] },
  { name: 'Audit API 2', host: 'Vercel', version: 'https://sightline-api-2.vercel.app/healthz',
    paths: ['web/**', 'src/engine/**', 'renderer/**', 'types/**', 'package*.json'] },
  { name: 'Weekly report', host: 'Netlify', version: 'https://sightline-weekly.netlify.app/version.json', workflow: 'weekly.yml',
    paths: ['weekly/**', 'src/engine/**', 'src/og/**', 'types/**', '.github/workflows/weekly.yml'] },
  { name: 'Search Lab', host: 'Vercel', version: 'https://search-lab.sightaud.com/healthz',
    paths: ['search-lab/**'] },
  { name: 'Audit API standby', host: 'Render', version: 'https://sightline-sg4d.onrender.com/healthz', optional: true,
    paths: ['web/**', 'src/engine/**', 'renderer/**', 'types/**', 'package*.json'] },
];

/** A deploy takes a few minutes, so a change this new is not late yet. */
export const GRACE_MS = 45 * 60_000;

/** running: the commit the server reports, null when it does not answer, '' when it does not say. includes: does it contain the wanted change? */
export function judge(running: string | null, includes: boolean, wantedAt: number, now: number): State {
  if (running === null) return 'not answering';
  if (includes) return 'in sync';
  if (now - wantedAt < GRACE_MS) return 'deploying';
  return running ? 'behind' : 'unknown';
}

/** A standby may sleep, and a server that has not reported a commit yet proves nothing. */
export const isProblem = (r: Row): boolean => !r.optional && (r.state === 'behind' || r.state === 'not answering');

export function table(rows: Row[]): string {
  const mark: Record<State, string> = { 'in sync': '✅', deploying: '⏳', behind: '❌', 'not answering': '❌', unknown: '❔' };
  return ['| Server | Host | State | Runs | Main |', '| --- | --- | --- | --- | --- |',
    ...rows.map((r) => `| ${r.name} | ${r.host} | ${r.optional && r.state === 'not answering' ? '💤 asleep (standby)' : `${mark[r.state]} ${r.state}`} | ${r.running.slice(0, 7) || '–'} | ${r.wanted.slice(0, 7)} |`)].join('\n');
}

const run = (cmd: string, args: string[]) => execFileSync(cmd, args, { encoding: 'utf8' }).trim();
const TITLE = 'Servers are out of step with main';

/** The commit a server says it runs. Three tries, so one lost connection is not an alarm. */
async function runningCommit(url: string): Promise<string | null> {
  for (let i = 0; i < 3; i++) {
    if (i) await new Promise((r) => setTimeout(r, 8000));
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20_000), redirect: 'error', headers: { 'cache-control': 'no-cache' } });
      if (res.status === 404) return '';
      if (!res.ok) continue;
      const commit = ((await res.json()) as { commit?: unknown }).commit;
      // It comes from the network and goes to git, so only a real commit id is let through.
      return typeof commit === 'string' && /^[0-9a-f]{40}$/.test(commit) ? commit : '';
    } catch { /* try again */ }
  }
  return null;
}

function contains(running: string | null, wanted: string): boolean {
  if (!running) return false;
  try { run('git', ['merge-base', '--is-ancestor', wanted, running]); return true; } catch { return false; }
}

async function main(): Promise<void> {
  const fix = process.argv.includes('--fix');
  const rows = await Promise.all(SERVERS.map(async (s): Promise<Row> => {
    const [wanted = '', at = '0'] = run('git', ['log', '-1', '--format=%H %ct', '--', ...s.paths.map((p) => `:(glob)${p}`)]).split(' ');
    const running = await runningCommit(s.version);
    return { ...s, wanted, running: running ?? '', state: judge(running, contains(running, wanted), Number(at) * 1000, Date.now()) };
  }));
  const problems = rows.filter(isProblem);
  const started: string[] = [];
  // A server that does not answer is not helped by a new deploy, so only the ones that are behind get one.
  for (const workflow of new Set(problems.flatMap((r) => (r.state === 'behind' && r.workflow) || []))) {
    if (fix) run('gh', ['workflow', 'run', workflow, '--ref', 'main']);
    started.push(workflow);
  }
  const report = [table(rows), '', started.length ? `${fix ? 'Deploy started' : 'Would start'}: ${started.map((w) => `\`${w}\``).join(', ')}` : problems.length ? 'Nothing to start from here: look at the dashboard of the host.' : 'Every server runs what is in main.'].join('\n');
  console.log(report);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${report}\n`);
  if (!fix) return;

  const open = (JSON.parse(run('gh', ['issue', 'list', '--state', 'open', '--author', 'app/github-actions', '--limit', '50', '--json', 'number,title'])) as { number: number; title: string }[]).find((i) => i.title === TITLE);
  const body = `${report}\n\nThis issue is written by \`.github/workflows/gitops.yml\` and closes itself when every server is in step.`;
  if (problems.length && open) run('gh', ['issue', 'edit', String(open.number), '--body', body]);
  else if (problems.length) run('gh', ['issue', 'create', '--title', TITLE, '--body', body]);
  else if (open) run('gh', ['issue', 'close', String(open.number), '--comment', `${report}`]);
}

if (process.argv[1]?.endsWith('check.ts')) void main().catch((e) => { console.error(e); process.exitCode = 1; });
