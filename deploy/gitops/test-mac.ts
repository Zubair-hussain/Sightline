/* Tests the Mac download on a real Mac, the way a person gets it: unpack the .zip, check the signature, open the app,
   audit a website, then go through every theme and layout.  node deploy/gitops/test-mac.ts <Sightline-mac-universal.zip> <folder for pictures> */
import { execFileSync, spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

const [zip, out] = process.argv.slice(2);
if (!zip || !out) throw new Error('Usage: node deploy/gitops/test-mac.ts <zip> <folder>');
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'sightline-'));
const appPath = path.join(work, 'Sightline.app');
const show = (title: string, text: string) => console.log(`\n== ${title}\n${text.trim()}`);

execFileSync('ditto', ['-xk', zip, work]);
// Apple Silicon refuses to open an app whose signature is missing or broken: "Sightline is damaged and can't be opened".
execFileSync('codesign', ['--verify', '--deep', '--strict', '--verbose=2', appPath], { stdio: 'inherit' });
show('Signature', spawnSync('codesign', ['-dv', appPath], { encoding: 'utf8' }).stderr);
show('Processors', execFileSync('lipo', ['-archs', path.join(appPath, 'Contents/MacOS/Sightline')], { encoding: 'utf8' }));
// Only an Apple Developer ID is "accepted" here. Without one, people confirm the first start themselves, so this is only shown.
show('Gatekeeper', spawnSync('spctl', ['--assess', '--type', 'execute', '-vv', appPath], { encoding: 'utf8' }).stderr);

/** Runs the app with its own empty profile and waits for it to close. */
function run(name: string, args: string[], minutes: number): string {
  const dir = path.resolve(out!, name);
  const r = spawnSync(path.join(appPath, 'Contents/MacOS/Sightline'), [...args, `--user-data-dir=${path.join(work, 'profile')}`, `--out=${dir}`], { encoding: 'utf8', timeout: minutes * 60_000 });
  // The app closes politely (exit 0) when its time is up, so the time limit is checked too.
  if (r.error || r.status !== 0) throw new Error(`The app stopped during "${name}" (exit ${r.status}, signal ${r.signal}${r.error ? `, ${r.error.message}` : ''})\n${r.stdout}\n${r.stderr}`);
  return dir;
}

const audit = run('audit', ['--smoke=https://example.com'], 12);
const scores = fs.readFileSync(path.join(audit, 'summary.txt'), 'utf8');
if (!/^cat-seo \d/m.test(scores) || !/^cat-performance \d/m.test(scores)) throw new Error(`The audit did not finish:\n${scores}`);
show('Audit of example.com', scores);
show('Themes and layouts', fs.readFileSync(path.join(run('themes', ['--theme-tour'], 10), 'result.txt'), 'utf8'));
