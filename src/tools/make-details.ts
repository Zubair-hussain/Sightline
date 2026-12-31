/** Writes docs/details/<language>/<task>.md from src/engine/details. Run: npm run docs:details */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { LANGUAGES, TOPICS, detailsPage, languageIndex, pageToMarkdown } from '../engine/details';

const root = path.join(__dirname, '../../docs/details');
for (const language of LANGUAGES) {
  const dir = path.join(root, language.slug);
  fs.mkdirSync(dir, { recursive: true });
  for (const topic of TOPICS) fs.writeFileSync(path.join(dir, `${topic.slug}.md`), pageToMarkdown(detailsPage(language, topic)));
  fs.writeFileSync(path.join(dir, 'README.md'), languageIndex(language));
}
console.log(`${LANGUAGES.length * TOPICS.length} pages in ${root}`);
