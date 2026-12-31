import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import ts from 'typescript';
import { LANGUAGES, TOPICS, SYNTAX_CHECKED, detailsPage, detailsText, findLanguage, findTopic, pageToMarkdown } from '../src/engine/details';

const root = path.join(__dirname, '../..');
const pages = LANGUAGES.flatMap((l) => TOPICS.map((t) => detailsPage(l, t)));

test('every language has a page for every task', () => {
  assert.equal(pages.length, LANGUAGES.length * TOPICS.length);
  assert.ok(pages.length >= 1000);
  assert.equal(new Set(TOPICS.map((t) => t.slug)).size, TOPICS.length, 'task names are unique');
  assert.equal(new Set(pages.map((p) => `${p.language.slug}\n${p.code}`)).size, pages.length, 'no two pages in a language share the same code');
  for (const p of pages) assert.ok(!/undefined|\[object Object\]/.test(p.code), p.title);
});

test('the committed docs match the generator', () => {
  for (const p of pages) {
    const file = path.join(root, 'docs/details', p.language.slug, `${p.topic.slug}.md`);
    assert.equal(fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'), pageToMarkdown(p), `${file} is stale: run npm run docs:details`);
  }
});

test('details text lists languages, then tasks, then code', () => {
  assert.match(detailsText(), /python/);
  assert.match(detailsText('py'), /quick-audit/);
  assert.match(detailsText('C#', 'fail-under'), /--fail-under/);
  assert.equal(findLanguage('__proto__'), undefined);
  assert.equal(findLanguage('constructor'), undefined);
  assert.equal(findTopic('nope'), undefined);
  assert.throws(() => detailsText('cobol'), /Unknown language/);
  assert.throws(() => detailsText('python', 'nope'), /Unknown task/);
});

test('every option the examples pass exists in the command line', () => {
  const cli = fs.readFileSync(path.join(root, 'src/cli/sightline.ts'), 'utf8');
  for (const flag of new Set(TOPICS.flatMap((t) => t.args).filter((a) => a.startsWith('--')))) assert.ok(cli.includes(flag.slice(2)), flag);
});

const PARSERS: Record<string, (file: string) => [string, string[]]> = {
  javascript: (f) => [process.execPath, ['--check', f]],
  python: (f) => ['python', ['-c', 'import sys; compile(open(sys.argv[1], encoding="utf-8").read(), sys.argv[1], "exec")', f]],
  perl: (f) => ['perl', ['-c', f]],
  bash: (f) => ['bash', ['-n', f]],
  powershell: (f) => ['powershell', ['-NoProfile', '-Command', `$e=$null; [void][System.Management.Automation.Language.Parser]::ParseFile('${f}', [ref]$null, [ref]$e); if ($e.Count) { $e; exit 1 }`]],
};

for (const slug of SYNTAX_CHECKED) {
  const probe: [string, string[]] | null = slug === 'python' ? ['python', ['--version']] : slug === 'perl' ? ['perl', ['-v']] : slug === 'bash' ? ['bash', ['--version']] : slug === 'powershell' ? ['powershell', ['-NoProfile', '-Command', '1']] : null;
  const missing = probe !== null && spawnSync(probe[0], probe[1]).status !== 0;
  test(`${slug} examples parse`, { skip: missing && `${slug} is not installed` }, () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'details-'));
    const language = findLanguage(slug)!;
    for (const topic of TOPICS) {
      const file = path.join(dir, `${topic.slug}-${path.basename(language.file)}`);
      fs.writeFileSync(file, detailsPage(language, topic).code);
      if (slug === 'typescript') {
        const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { reportDiagnostics: true, compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } });
        assert.deepEqual(out.diagnostics, [], topic.slug);
        continue;
      }
      const [cmd, args] = PARSERS[slug](file);
      execFileSync(cmd, args, { stdio: 'pipe' });
    }
    fs.rmSync(dir, { recursive: true, force: true });
  });
}
