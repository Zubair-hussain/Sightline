/* Renders PRIVACY.md to web/public/Sightline-Privacy-Policy.pdf. Run: npm run privacy-pdf */
import { app, BrowserWindow } from 'electron';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';

const ROOT = path.join(__dirname, '..', '..');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function inline(text: string): string {
  return esc(text)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(https?:\/\/[^\s)]+[^\s).,;:!?])/g, '<a href="$1">$1</a>');
}

/** The same small Markdown subset as TERMS.md: headings, bullets, paragraphs, bold, links. */
function body(md: string): string {
  const out: string[] = [];
  let list: string[] = [];
  const flush = () => { if (list.length) { out.push(`<ul>${list.map((l) => `<li>${inline(l)}</li>`).join('')}</ul>`); list = []; } };
  for (const raw of md.replace(/\r\n/g, '\n').split('\n')) {
    const line = raw.trimEnd();
    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    const bullet = line.match(/^\s*[-*]\s+(.*)$/);
    if (heading) { flush(); out.push(`<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`); }
    else if (bullet) list.push(bullet[1]);
    else if (line.trim()) { flush(); out.push(/^Version:/.test(line) ? `<p class="ver">${inline(line)}</p>` : `<p>${inline(line)}</p>`); }
    else flush();
  }
  flush();
  return out.join('\n');
}

async function main(): Promise<void> {
  const md = await fs.readFile(path.join(ROOT, 'PRIVACY.md'), 'utf8');
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  body { font: 11pt/1.5 "Segoe UI", -apple-system, Helvetica, Arial, sans-serif; color: #1d1d1f; }
  h1 { font-size: 24pt; margin: 0 0 4pt; } h2 { font-size: 14pt; margin: 18pt 0 4pt; }
  .ver { color: #6e6e73; margin: 0 0 12pt; } ul { padding-left: 18pt; } li { margin: 3pt 0; }
  a { color: #0066cc; text-decoration: none; } p { margin: 6pt 0; }
  </style></head><body>${body(md)}</body></html>`;
  await app.whenReady();
  const win = new BrowserWindow({ show: false, webPreferences: { sandbox: true } });
  await win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
  const pdf = await win.webContents.printToPDF({ pageSize: 'A4', printBackground: true, margins: { marginType: 'default' } });
  await fs.writeFile(path.join(ROOT, 'web', 'public', 'Sightline-Privacy-Policy.pdf'), pdf);
  console.log('Wrote web/public/Sightline-Privacy-Policy.pdf');
  app.quit();
}

main().catch((e) => { console.error(e); app.exit(1); });
