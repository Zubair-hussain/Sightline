import 'server-only';
import { readFileSync } from 'node:fs';
import path from 'node:path';

/** PRIVACY.md from the repository root: the same text as the downloadable PDF. */
export function readPrivacy(): { version: string; markdown: string } {
  const markdown = readFileSync(path.join(process.cwd(), '..', 'PRIVACY.md'), 'utf8');
  return { version: markdown.match(/^Version:\s*(\S+)/m)?.[1] ?? '', markdown };
}
