/* Decides whether a push to main is a new version. The version in package.json is the only switch: raise it, describe it in
   CHANGELOG.md, merge, and the installers are built, tested and published.  node deploy/gitops/release.ts */
import { execFileSync } from 'node:child_process';
import * as fs from 'node:fs';

/** The text under "## 1.2.0 — …" in the changelog. */
export function releaseNotes(changelog: string, version: string): string {
  const lines = changelog.split(/\r?\n/);
  const start = lines.findIndex((l) => l === `## ${version}` || l.startsWith(`## ${version} `));
  if (start < 0) return '';
  const end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  return lines.slice(start + 1, end < 0 ? undefined : end).join('\n').trim();
}

const parts = (v: string) => v.replace(/^v/, '').split('.').map(Number);
const newer = (a: string, b: string) => { const [x, y] = [parts(a), parts(b)]; const i = [0, 1, 2].find((n) => x[n] !== y[n]); return i !== undefined && x[i]! > y[i]!; };

export function releasePlan(version: string, changelog: string, tags: string[]): { publish: boolean; reason: string; notes: string } {
  const no = (reason: string) => ({ publish: false, reason, notes: '' });
  if (!/^\d+\.\d+\.\d+$/.test(version)) return no(`${version} is not a normal version number, so it is not released`);
  if (tags.includes(`v${version}`)) return no(`v${version} is already released`);
  const later = tags.find((t) => /^v\d+\.\d+\.\d+$/.test(t) && newer(t, version));
  if (later) return no(`${later} is newer than ${version}`);
  const notes = releaseNotes(changelog, version);
  return notes ? { publish: true, reason: `v${version} is new`, notes } : no(`CHANGELOG.md has nothing under "## ${version}"`);
}

if (process.argv[1]?.endsWith('release.ts')) {
  const { version } = JSON.parse(fs.readFileSync('package.json', 'utf8')) as { version: string };
  const changelog = fs.readFileSync('CHANGELOG.md', 'utf8');
  const plan = releasePlan(version, changelog, execFileSync('git', ['tag', '-l'], { encoding: 'utf8' }).split(/\s+/).filter(Boolean));
  console.log(plan.reason);
  fs.writeFileSync('release-notes.md', `${releaseNotes(changelog, version)}\n`);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `publish=${plan.publish}\ntag=v${version}\n`);
}
