import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { findUnusedCode, formatUnusedLog, stripComments } from '../src/engine/unused-code';

async function project(files: Record<string, string>): Promise<string> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'sl-unused-'));
  for (const [name, body] of Object.entries(files)) {
    await fs.mkdir(path.dirname(path.join(dir, name)), { recursive: true });
    await fs.writeFile(path.join(dir, name), body);
  }
  return dir;
}
const names = async (files: Record<string, string>, opts = {}) => (await findUnusedCode(await project(files), opts)).findings.map((f) => f.name).sort();

test('TypeScript: a function used once is kept, an unused one is reported with its line', async () => {
  const dir = await project({
    'a.ts': 'export function used() { return 1; }\nfunction dead() { return 2; }\nconst alsoDead = () => 3;\nconsole.log(used());\n',
  });
  const r = await findUnusedCode(dir);
  assert.deepEqual(r.findings.map((f) => [f.name, f.line, f.kind]), [['dead', 2, 'function'], ['alsoDead', 3, 'function']]);
});

test('a name used only in a comment is still unused', async () => {
  assert.deepEqual(await names({ 'a.ts': '// helper()\nfunction helper() {}\n' }), ['helper']);
});

test('a name used in another file counts as used', async () => {
  assert.deepEqual(await names({ 'a.ts': 'export function shared() {}\n', 'b.ts': "import { shared } from './a';\nshared();\n" }), []);
});

test('exported items get medium confidence and can be left out', async () => {
  const dir = await project({ 'a.ts': 'export function api() {}\nfunction local() {}\n' });
  const r = await findUnusedCode(dir);
  assert.equal(r.findings.find((f) => f.name === 'api')?.confidence, 'medium');
  assert.equal(r.findings.find((f) => f.name === 'local')?.confidence, 'high');
  assert.deepEqual((await findUnusedCode(dir, { skipExported: true })).findings.map((f) => f.name), ['local']);
});

test('framework entry points and the ignore marker are never reported', async () => {
  assert.deepEqual(await names({ 'route.ts': 'export async function GET() {}\nexport const metadata = {};\n// sightline-ignore-unused\nfunction kept() {}\n' }), []);
});

test('JavaScript, interfaces, types and enums are found', async () => {
  const got = await names({ 'a.ts': 'interface Gone {}\ntype Lost = string;\nenum Never { A }\nclass Ghost {}\n', 'b.js': 'function oldHelper() {}\n' });
  assert.deepEqual(got, ['Ghost', 'Gone', 'Lost', 'Never', 'oldHelper']);
});

test('Rust: unused fn and struct are reported; main, tests and attributes are skipped', async () => {
  const got = await names({
    'main.rs': 'fn main() { used(); }\nfn used() {}\nfn unused_fn() {}\nstruct Unused;\n#[test]\nfn a_test() {}\n#[tauri::command]\nfn command() {}\n',
  });
  assert.deepEqual(got, ['Unused', 'unused_fn']);
});

test('Rust lifetimes and char literals do not hide later code', async () => {
  assert.deepEqual(await names({ 'a.rs': "fn keep<'a>(x: &'a str) -> char { 'z' }\nfn dead() {}\nfn main() { keep(\"\"); }\n" }), ['dead']);
});

test('Java: unused methods and classes are reported; @Override and getters are skipped', async () => {
  const got = await names({
    'App.java': 'public class App {\n  public static void main(String[] a) { used(); }\n  private static void used() {}\n  private static void unusedMethod() {}\n  @Override\n  public String toString() { return ""; }\n  public int getAge() { return 1; }\n}\nclass Orphan {}\n',
  });
  assert.deepEqual(got, ['Orphan', 'unusedMethod']);
});

test('CSS: unused class, id, keyframes and variable are found; used ones are not', async () => {
  const got = await names({
    'a.css': ':root { --brand: red; --spare: blue; }\n.used { color: var(--brand); animation: spin 1s; }\n.dead-class { color: red; }\n#dead-id { color: red; }\n@keyframes spin { to { opacity: 1; } }\n@keyframes unused-spin { to { opacity: 1; } }\n',
    'index.html': '<div class="used" id="x"></div>',
  });
  assert.deepEqual(got, ['#dead-id', '--spare', '.dead-class', '@keyframes unused-spin']);
});

test('CSS classes built from a prefix at run time are not reported', async () => {
  assert.deepEqual(await names({ 'a.css': '.btn-primary { color: red; }\n', 'a.ts': 'const cls = `btn-${kind}`;\ndocument.body.className = cls;\n' }), []);
});

test('comment stripping keeps line numbers and strings', () => {
  const out = stripComments('a // x\n/* b\nc */ "//not"\n', 'typescript');
  assert.equal(out.split('\n').length, 4);
  assert.ok(out.includes('"//not"'));
  assert.ok(!out.includes('x'));
});

test('node_modules and build folders are skipped, and the log lists file and line', async () => {
  const dir = await project({ 'node_modules/p/i.js': 'function skipMe() {}\n', 'src/a.ts': 'function dead() {}\n' });
  const r = await findUnusedCode(dir);
  assert.deepEqual(r.findings.map((f) => f.name), ['dead']);
  const log = formatUnusedLog(r);
  assert.ok(log.includes('src/a.ts') && log.includes('line    1') && log.includes('dead'));
});

test('a default export is loaded by its file, not by name', async () => {
  assert.deepEqual(await names({ 'page.tsx': 'export default function Page() { return null; }\nexport const maxDuration = 30;\n' }), []);
});
