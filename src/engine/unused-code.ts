import * as fs from 'node:fs/promises';
import * as path from 'node:path';

/**
 * Finds code that is written but never used, in TypeScript, JavaScript, Rust, Java and CSS.
 *
 * It is a fast, conservative scan, not a compiler: a name counts as used when it appears anywhere else in the
 * project (even once, even in a test or a string), so a reported item is very likely dead. It can still miss
 * dead code, and it cannot see names built at run time. See docs/unused-code.
 */

export type Language = 'typescript' | 'javascript' | 'rust' | 'java' | 'css';
export type FindingKind =
  | 'function' | 'class' | 'interface' | 'type' | 'enum' | 'constant' | 'struct' | 'trait' | 'method'
  | 'css-class' | 'css-id' | 'css-keyframes' | 'css-variable';

export interface UnusedFinding {
  name: string;
  kind: FindingKind;
  language: Language;
  /** Path relative to the scanned folder, with forward slashes. */
  file: string;
  line: number;
  /** Exported or public. It may be an API for other projects, so it is reported with lower confidence. */
  exported: boolean;
  confidence: 'high' | 'medium';
  reason: string;
}

export interface UnusedOptions {
  /** Extra folder or file names to skip (matched against each path segment). */
  ignore?: string[];
  /** Leave out exported and public items (useful for a library whose exports are its product). */
  skipExported?: boolean;
  maxFiles?: number;
  maxFileBytes?: number;
  onProgress?: (message: string) => void;
}

export interface UnusedReport {
  root: string;
  scanned: { files: number; bytes: number; byLanguage: Record<Language, number> };
  declarations: number;
  findings: UnusedFinding[];
  skipped: { tooLarge: number; fileLimitReached: boolean };
  durationMs: number;
}

const SKIP_DIRS = new Set(['node_modules', '.git', '.hg', '.svn', 'dist', 'out', 'out-test', 'build', 'target', '.next', '.nuxt', '.svelte-kit',
  'coverage', 'vendor', '.gradle', '.idea', '.vscode', '.turbo', '.cache', '__pycache__', '.venv', 'venv', '.terraform', 'Pods']);

const LANG_BY_EXT: Record<string, Language> = {
  '.ts': 'typescript', '.tsx': 'typescript', '.mts': 'typescript', '.cts': 'typescript',
  '.js': 'javascript', '.jsx': 'javascript', '.mjs': 'javascript', '.cjs': 'javascript',
  '.rs': 'rust', '.java': 'java', '.css': 'css', '.scss': 'css', '.less': 'css',
};
/** Files that are not scanned for dead code but whose text counts as "usage" (class names, ids, variables). */
const TEMPLATE_EXTS = new Set(['.html', '.htm', '.vue', '.svelte', '.astro', '.mdx', '.php', '.erb', '.hbs', '.ejs', '.twig']);
/** Data and docs: they can list class names (a safelist) but never call a function. */
const DATA_EXTS = new Set(['.xml', '.json', '.md', '.yml', '.yaml', '.toml']);
const MARKUP_EXTS = new Set([...TEMPLATE_EXTS, ...DATA_EXTS]);

/** Names that frameworks call by convention, so a missing caller does not mean they are dead. */
const ENTRY_NAMES = new Set([
  'main', 'default', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS', 'metadata', 'generateMetadata', 'generateStaticParams',
  'generateViewport', 'viewport', 'dynamic', 'dynamicParams', 'revalidate', 'maxDuration', 'fetchCache', 'preferredRegion', 'runtime', 'config', 'middleware', 'handler', 'loader', 'action', 'setup', 'teardown',
  'toString', 'equals', 'hashCode', 'compareTo', 'run', 'call', 'close', 'finalize', 'clone', 'fmt', 'from', 'into', 'drop', 'eq', 'ne', 'cmp',
  'partial_cmp', 'hash', 'default_', 'deref', 'deref_mut', 'next', 'index', 'index_mut', 'add', 'sub', 'mul', 'div', 'neg', 'not', 'as_ref',
  'as_mut', 'borrow', 'try_from', 'from_str', 'to_string', 'serialize', 'deserialize', 'poll', 'build',
]);
const JAVA_BEAN = /^(get|set|is)[A-Z]/;
const RUST_FRAMEWORK_ATTR = /^#\[(?!derive|allow|warn|deny|inline|doc|must_use|deprecated|cfg\(not\(test)/;
const JAVA_PLAIN_ANNOTATION = /^@(SuppressWarnings|Deprecated|SafeVarargs|Nullable|NonNull|NotNull|Nonnull)\b/;
const JS_KEYWORDS = new Set(['if', 'for', 'while', 'switch', 'catch', 'function', 'return', 'constructor', 'else', 'do', 'try', 'with', 'new']);
const IGNORE_MARK = 'sightline-ignore-unused';

interface Decl {
  name: string; kind: FindingKind; language: Language; file: string; line: number; exported: boolean;
  /** Called by a framework or runtime by convention: never reported. */
  skip: boolean;
}

/** Blanks out comments but keeps every newline and strings intact, so line numbers stay true. */
export function stripComments(text: string, lang: Language): string {
  const out: string[] = [];
  const n = text.length;
  const lineComments = lang !== 'css';
  let i = 0;
  while (i < n) {
    const ch = text[i];
    const next = text[i + 1];
    if (lineComments && ch === '/' && next === '/') {
      while (i < n && text[i] !== '\n') { out.push(' '); i++; }
      continue;
    }
    if (ch === '/' && next === '*') {
      out.push(' ', ' '); i += 2;
      while (i < n && !(text[i] === '*' && text[i + 1] === '/')) { out.push(text[i] === '\n' ? '\n' : ' '); i++; }
      if (i < n) { out.push(' ', ' '); i += 2; }
      continue;
    }
    if (ch === '"' || ch === '`' || (ch === "'" && !(lang === 'rust' && !/^'(\\.[^']*|[^\\'])'/.test(text.slice(i, i + 12))))) {
      const quote = ch;
      out.push(ch); i++;
      while (i < n) {
        const c = text[i];
        if (c === '\\') { out.push(c); if (i + 1 < n) out.push(text[i + 1]); i += 2; continue; }
        if (c === '\n' && quote !== '`') break; // unterminated: do not swallow the rest of the file
        out.push(c); i++;
        if (c === quote) break;
      }
      continue;
    }
    out.push(ch); i++;
  }
  return out.join('');
}

async function walk(root: string, opts: Required<Pick<UnusedOptions, 'maxFiles'>> & { ignore: Set<string> }): Promise<{ files: string[]; limit: boolean }> {
  const files: string[] = [];
  let limit = false;
  async function go(dir: string): Promise<void> {
    if (limit) return;
    let entries: import('node:fs').Dirent[];
    try { entries = await fs.readdir(dir, { withFileTypes: true }); } catch { return; }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const e of entries) {
      if (e.isSymbolicLink()) continue;
      if (opts.ignore.has(e.name) || (e.isDirectory() && SKIP_DIRS.has(e.name))) continue;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) { await go(full); continue; }
      const ext = path.extname(e.name).toLowerCase();
      if (!(ext in LANG_BY_EXT) && !MARKUP_EXTS.has(ext)) continue;
      if (/\.(min\.js|min\.css|d\.ts|map)$/i.test(e.name)) continue;
      if (files.length >= opts.maxFiles) { limit = true; return; }
      files.push(full);
    }
  }
  await go(root);
  return { files, limit };
}

function prevMeaningful(lines: string[], index: number): string {
  for (let i = index - 1; i >= Math.max(0, index - 4); i--) {
    const t = lines[i].trim();
    if (t) return t;
  }
  return '';
}

function ignored(lines: string[], index: number): boolean {
  return lines[index].includes(IGNORE_MARK) || (index > 0 && lines[index - 1].includes(IGNORE_MARK));
}

function scriptDecls(code: string, original: string[], lang: Language, file: string): Decl[] {
  const lines = code.split('\n');
  const out: Decl[] = [];
  const add = (name: string, kind: FindingKind, index: number, exported: boolean) => {
    if (!name || name === '_' || name.startsWith('__')) return;
    out.push({ name, kind, language: lang, file, line: index + 1, exported, skip: ENTRY_NAMES.has(name) || /\bexport\s+default\b/.test(lines[index]) || ignored(original, index) });
  };
  lines.forEach((l, idx) => {
    let m: RegExpMatchArray | null;
    if ((m = l.match(/^\s*(export\s+)?(?:default\s+)?(?:declare\s+)?(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)/))) return add(m[2], 'function', idx, !!m[1]);
    if ((m = l.match(/^\s*(export\s+)?(?:default\s+)?(?:declare\s+)?(?:abstract\s+)?class\s+([A-Za-z_$][\w$]*)/))) return add(m[2], 'class', idx, !!m[1]);
    if (lang === 'typescript') {
      if ((m = l.match(/^\s*(export\s+)?(?:declare\s+)?interface\s+([A-Za-z_$][\w$]*)/))) return add(m[2], 'interface', idx, !!m[1]);
      if ((m = l.match(/^\s*(export\s+)?(?:declare\s+)?type\s+([A-Za-z_$][\w$]*)\s*(?:<[^=]*>)?\s*=/))) return add(m[2], 'type', idx, !!m[1]);
      if ((m = l.match(/^\s*(export\s+)?(?:declare\s+)?(?:const\s+)?enum\s+([A-Za-z_$][\w$]*)/))) return add(m[2], 'enum', idx, !!m[1]);
    }
    // Top-level variables only (no indentation): local variables belong to the compiler's own unused-variable check.
    if ((m = l.match(/^(export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*(?::[^=]+)?=\s*(.*)$/))) {
      const rest = m[3];
      const isFn = /^(async\s+)?(function\b|\([^)]*\)\s*(:[^=]+)?=>|[A-Za-z_$][\w$]*\s*=>)/.test(rest) || /^(async\s+)?\($/.test(rest.trim());
      return add(m[2], isFn ? 'function' : 'constant', idx, !!m[1]);
    }
  });
  return out;
}

function rustDecls(code: string, original: string[], file: string): Decl[] {
  const lines = code.split('\n');
  const out: Decl[] = [];
  lines.forEach((l, idx) => {
    let m: RegExpMatchArray | null;
    let kind: FindingKind | null = null;
    let name = '';
    let pub = false;
    if ((m = l.match(/^\s*(pub(?:\([^)]*\))?\s+)?(?:default\s+)?(?:const\s+)?(?:async\s+)?(?:unsafe\s+)?(?:extern\s+"[^"]*"\s+)?fn\s+([A-Za-z_]\w*)/))) { kind = 'function'; name = m[2]; pub = !!m[1]; }
    else if ((m = l.match(/^\s*(pub(?:\([^)]*\))?\s+)?struct\s+([A-Za-z_]\w*)/))) { kind = 'struct'; name = m[2]; pub = !!m[1]; }
    else if ((m = l.match(/^\s*(pub(?:\([^)]*\))?\s+)?enum\s+([A-Za-z_]\w*)/))) { kind = 'enum'; name = m[2]; pub = !!m[1]; }
    else if ((m = l.match(/^\s*(pub(?:\([^)]*\))?\s+)?(?:unsafe\s+)?trait\s+([A-Za-z_]\w*)/))) { kind = 'trait'; name = m[2]; pub = !!m[1]; }
    else if ((m = l.match(/^\s*(pub(?:\([^)]*\))?\s+)?type\s+([A-Za-z_]\w*)\s*(?:<[^=]*>)?\s*=/))) { kind = 'type'; name = m[2]; pub = !!m[1]; }
    else if ((m = l.match(/^\s*(pub(?:\([^)]*\))?\s+)?(?:const|static)\s+(?:mut\s+)?([A-Za-z_]\w*)\s*:/))) { kind = 'constant'; name = m[2]; pub = !!m[1]; }
    if (!kind || name === '_' || name.startsWith('__')) return;
    const prev = prevMeaningful(lines, idx);
    const attrSkip = RUST_FRAMEWORK_ATTR.test(prev) || /^#\[(cfg\(test\)|test|tokio::test)\]/.test(prev);
    out.push({ name, kind, language: 'rust', file, line: idx + 1, exported: pub, skip: ENTRY_NAMES.has(name) || attrSkip || ignored(original, idx) });
  });
  return out;
}

function javaDecls(code: string, original: string[], file: string): Decl[] {
  const lines = code.split('\n');
  const out: Decl[] = [];
  lines.forEach((l, idx) => {
    let m: RegExpMatchArray | null;
    const prev = prevMeaningful(lines, idx);
    const annotated = prev.startsWith('@') && !JAVA_PLAIN_ANNOTATION.test(prev);
    if ((m = l.match(/^\s*((?:(?:public|protected|private|abstract|final|static|sealed|non-sealed|strictfp)\s+)*)(class|interface|enum|record)\s+([A-Za-z_]\w*)/))) {
      const kind: FindingKind = m[2] === 'interface' ? 'interface' : m[2] === 'enum' ? 'enum' : 'class';
      out.push({ name: m[3], kind, language: 'java', file, line: idx + 1, exported: /\bpublic\b/.test(m[1]), skip: annotated || ENTRY_NAMES.has(m[3]) || m[3] === path.basename(file, '.java') || ignored(original, idx) });
      return;
    }
    if ((m = l.match(/^\s+((?:(?:public|protected|private|static|final|abstract|synchronized|native|default)\s+)+)([\w<>\[\],.?]+(?:\s*<[^>]*>)?)\s+([A-Za-z_]\w*)\s*\(/))) {
      const name = m[3];
      if (JS_KEYWORDS.has(name)) return;
      out.push({ name, kind: 'method', language: 'java', file, line: idx + 1, exported: /\b(public|protected)\b/.test(m[1]),
        skip: annotated || ENTRY_NAMES.has(name) || JAVA_BEAN.test(name) || ignored(original, idx) });
    }
  });
  return out;
}

interface CssDecls { classes: Map<string, { file: string; line: number }>; ids: Map<string, { file: string; line: number }>;
  keyframes: Map<string, { file: string; line: number }>; vars: Map<string, { file: string; line: number; count: number }>; }

/** Reads selectors, @keyframes names and custom properties out of (comment-free) CSS, SCSS or Less. */
function cssDecls(code: string, original: string[], file: string, into: CssDecls): void {
  let buf = '';
  let bufLine = 1;
  let line = 1;
  const flushDeclaration = () => {
    const m = buf.match(/^\s*(--[\w-]+)\s*:/);
    if (m && !ignored(original, bufLine - 1)) {
      const prev = into.vars.get(m[1]);
      if (prev) prev.count++; else into.vars.set(m[1], { file, line: bufLine, count: 1 });
    }
  };
  const prelude = (text: string, startLine: number) => {
    const t = text.trim();
    if (!t) return;
    if (t.startsWith('@')) {
      const k = t.match(/^@(?:-\w+-)?keyframes\s+([\w-]+)/);
      if (k && !ignored(original, startLine - 1) && !into.keyframes.has(k[1])) into.keyframes.set(k[1], { file, line: startLine });
      return;
    }
    if (ignored(original, startLine - 1)) return;
    for (const c of t.matchAll(/\.(-?[_a-zA-Z][\w-]*)(?![\w\\-])/g)) if (!into.classes.has(c[1])) into.classes.set(c[1], { file, line: startLine });
    for (const c of t.matchAll(/#(-?[_a-zA-Z][\w-]*)(?![\w\\-])/g)) if (!into.ids.has(c[1])) into.ids.set(c[1], { file, line: startLine });
  };
  let inUrl = 0;
  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    if (ch === '\n') line++;
    if (ch === '(') inUrl++;
    if (ch === ')') inUrl = Math.max(0, inUrl - 1);
    if (ch === '"' || ch === "'") { // skip strings
      const q = ch; buf += ch; i++;
      while (i < code.length && code[i] !== q && code[i] !== '\n') { buf += code[i]; i++; }
      if (i < code.length) { if (code[i] === '\n') line++; buf += code[i]; }
      continue;
    }
    if (ch === '{' && inUrl === 0 && code[i - 1] !== '#' && code[i - 1] !== '@') { prelude(buf, bufLine); buf = ''; bufLine = line; continue; }
    if ((ch === ';' || ch === '}') && inUrl === 0) { flushDeclaration(); buf = ''; bufLine = line; continue; }
    if (buf === '' && /\s/.test(ch)) { bufLine = ch === '\n' ? line : bufLine; continue; }
    if (buf === '') bufLine = line;
    buf += ch;
  }
}

const IDENT = /[A-Za-z_$][\w$]*/g;
const CSS_TOKEN = /[A-Za-z_-][\w-]*/g;
const CUSTOM_PROP = /--[\w-]+/g;

function bump(map: Map<string, number>, key: string): void { map.set(key, (map.get(key) ?? 0) + 1); }

/** Scans a folder and reports every declaration that is never used anywhere else in it. */
export async function findUnusedCode(root: string, options: UnusedOptions = {}): Promise<UnusedReport> {
  const started = Date.now();
  const rootAbs = path.resolve(root);
  const stat = await fs.stat(rootAbs).catch(() => null);
  if (!stat?.isDirectory()) throw new Error(`Not a folder: ${root}`);
  const maxBytes = options.maxFileBytes ?? 1_000_000;
  const { files, limit } = await walk(rootAbs, { maxFiles: options.maxFiles ?? 8000, ignore: new Set(options.ignore ?? []) });

  const byLanguage: Record<Language, number> = { typescript: 0, javascript: 0, rust: 0, java: 0, css: 0 };
  const decls: Decl[] = [];
  const identCount = new Map<string, number>();     // identifiers in scripts (comments removed)
  const cssClassTokens = new Map<string, number>(); // class/id words in everything except style sheets
  const styleTokens = new Map<string, number>();    // words inside style sheets (keyframes usage)
  const propUse = new Map<string, number>();        // --custom-property occurrences everywhere
  const prefixes = new Set<string>();               // "btn-" in `btn-${x}`: dynamic class names
  const css: CssDecls = { classes: new Map(), ids: new Map(), keyframes: new Map(), vars: new Map() };
  let bytes = 0;
  let tooLarge = 0;

  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    const lang = LANG_BY_EXT[ext];
    const rel = path.relative(rootAbs, file).split(path.sep).join('/');
    let text: string;
    try {
      // One open handle for the size check and the read, so the file cannot change in between.
      const handle = await fs.open(file, 'r');
      try {
        if ((await handle.stat()).size > maxBytes) { tooLarge++; continue; }
        text = await handle.readFile('utf8');
      } finally { await handle.close(); }
    } catch { continue; }
    if (text.includes('\u0000')) continue;
    bytes += text.length;
    options.onProgress?.(rel);

    if (!lang) { // markup, docs and data files only feed usage
      for (const t of text.matchAll(CSS_TOKEN)) bump(cssClassTokens, t[0]);
      for (const t of text.matchAll(CUSTOM_PROP)) bump(propUse, t[0]);
      if (TEMPLATE_EXTS.has(ext)) for (const t of text.matchAll(IDENT)) bump(identCount, t[0]);
      continue;
    }
    byLanguage[lang]++;
    const code = stripComments(text, lang);
    const original = text.split('\n');
    if (lang === 'css') {
      cssDecls(code, original, rel, css);
      for (const t of code.matchAll(CSS_TOKEN)) bump(styleTokens, t[0]);
      for (const t of code.matchAll(CUSTOM_PROP)) bump(propUse, t[0]);
      continue;
    }
    for (const t of code.matchAll(IDENT)) bump(identCount, t[0]);
    for (const t of code.matchAll(CSS_TOKEN)) bump(cssClassTokens, t[0]);
    for (const t of code.matchAll(CUSTOM_PROP)) bump(propUse, t[0]);
    for (const t of code.matchAll(/([\w-]+-)\$\{/g)) prefixes.add(t[1]);
    for (const t of code.matchAll(/['"`]([\w-]+-)['"`]\s*\+/g)) prefixes.add(t[1]);
    if (lang === 'rust') decls.push(...rustDecls(code, original, rel));
    else if (lang === 'java') decls.push(...javaDecls(code, original, rel));
    else decls.push(...scriptDecls(code, original, lang, rel));
  }

  const declCount = new Map<string, number>();
  for (const d of decls) bump(declCount, d.name);

  const findings: UnusedFinding[] = [];
  for (const d of decls) {
    if (d.skip) continue;
    if (options.skipExported && d.exported) continue;
    if ((identCount.get(d.name) ?? 0) > (declCount.get(d.name) ?? 1)) continue;
    findings.push({
      name: d.name, kind: d.kind, language: d.language, file: d.file, line: d.line, exported: d.exported,
      confidence: d.exported ? 'medium' : 'high',
      reason: d.exported ? 'Exported or public, but nothing in this folder uses it. Keep it only if other projects import it.' : 'Declared but never used anywhere in this folder.',
    });
  }

  const usedByPrefix = (name: string) => [...prefixes].some((p) => name.startsWith(p));
  for (const [name, at] of css.classes) {
    if (cssClassTokens.has(name) || usedByPrefix(name)) continue;
    findings.push({ name: `.${name}`, kind: 'css-class', language: 'css', file: at.file, line: at.line, exported: false, confidence: 'high', reason: 'No script, template or page in this folder mentions this class.' });
  }
  for (const [name, at] of css.ids) {
    if (cssClassTokens.has(name) || usedByPrefix(name)) continue;
    findings.push({ name: `#${name}`, kind: 'css-id', language: 'css', file: at.file, line: at.line, exported: false, confidence: 'high', reason: 'No script, template or page in this folder mentions this id.' });
  }
  for (const [name, at] of css.keyframes) {
    if ((styleTokens.get(name) ?? 0) > 1 || cssClassTokens.has(name)) continue;
    findings.push({ name: `@keyframes ${name}`, kind: 'css-keyframes', language: 'css', file: at.file, line: at.line, exported: false, confidence: 'high', reason: 'No animation uses this keyframes name.' });
  }
  for (const [name, at] of css.vars) {
    if ((propUse.get(name) ?? 0) > at.count) continue;
    findings.push({ name, kind: 'css-variable', language: 'css', file: at.file, line: at.line, exported: false, confidence: 'high', reason: 'The custom property is set but never read with var() or from a script.' });
  }

  findings.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
  return {
    root: rootAbs,
    scanned: { files: files.length - tooLarge, bytes, byLanguage },
    declarations: decls.length + css.classes.size + css.ids.size + css.keyframes.size + css.vars.size,
    findings,
    skipped: { tooLarge, fileLimitReached: limit },
    durationMs: Date.now() - started,
  };
}

const LANG_NAME: Record<Language, string> = { typescript: 'TypeScript', javascript: 'JavaScript', rust: 'Rust', java: 'Java', css: 'CSS' };

/** The plain-text log: a summary, then every unused item grouped by file with its line number. */
export function formatUnusedLog(report: UnusedReport): string {
  const out: string[] = [];
  const high = report.findings.filter((f) => f.confidence === 'high').length;
  out.push('Sightline unused code log');
  out.push(`Folder:   ${report.root}`);
  out.push(`Scanned:  ${report.scanned.files} files (${Object.entries(report.scanned.byLanguage).filter(([, n]) => n > 0).map(([l, n]) => `${LANG_NAME[l as Language]} ${n}`).join(', ') || 'none'})`);
  out.push(`Found:    ${report.findings.length} unused item${report.findings.length === 1 ? '' : 's'} (${high} high confidence, ${report.findings.length - high} exported or public) of ${report.declarations} declarations`);
  if (report.skipped.tooLarge) out.push(`Skipped:  ${report.skipped.tooLarge} file${report.skipped.tooLarge === 1 ? '' : 's'} over the size limit`);
  if (report.skipped.fileLimitReached) out.push('Skipped:  file limit reached, so some files were not scanned');
  out.push('');
  out.push('A name counts as used when it appears anywhere else in the folder, even once. Items below appear nowhere else.');
  out.push('Check names built at run time before deleting. Add "sightline-ignore-unused" on or above a line to silence it.');
  out.push('');
  if (!report.findings.length) { out.push('Nothing unused found.'); return out.join('\n') + '\n'; }
  let current = '';
  for (const f of report.findings) {
    if (f.file !== current) { current = f.file; out.push(current); }
    out.push(`  line ${String(f.line).padStart(4)}  ${f.kind.padEnd(13)} ${f.name}${f.exported ? '  [exported]' : ''}`);
  }
  return out.join('\n') + '\n';
}
