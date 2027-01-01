/** "Details": one page for every language and task, built from topics.ts and languages.ts. */
import { LANGUAGES, SYNTAX_CHECKED, PACKAGE, API, type Language } from './languages';
import { TOPICS, type Topic } from './topics';

export { LANGUAGES, TOPICS, SYNTAX_CHECKED, PACKAGE, API };
export type { Language, Topic };

export interface DetailsPage {
  language: Language;
  topic: Topic;
  title: string;
  code: string;
  checked: boolean;
}

const SITES = ['https://example.com', 'https://example.org'];
const ALIASES: Record<string, string> = {
  ts: 'typescript', js: 'javascript', node: 'javascript', nodejs: 'javascript', py: 'python', 'c#': 'csharp', cs: 'csharp', dotnet: 'csharp',
  golang: 'go', rs: 'rust', rb: 'ruby', kt: 'kotlin', sh: 'bash', shell: 'bash', ps: 'powershell', pwsh: 'powershell', ex: 'elixir', pl: 'perl',
};

export function findLanguage(name: string): Language | undefined {
  const key = name.trim().toLowerCase();
  const slug = Object.hasOwn(ALIASES, key) ? ALIASES[key] : key;
  return LANGUAGES.find((l) => l.slug === slug);
}

export const findTopic = (name: string): Topic | undefined => TOPICS.find((t) => t.slug === name.trim().toLowerCase());

export function detailsPage(language: Language, topic: Topic): DetailsPage {
  const code = topic.shape === 'run' ? language.run(topic.args)
    : topic.shape === 'report' ? language.report(topic.args, topic.status ?? 'fail')
      : topic.shape === 'many' ? language.many(SITES, topic.args)
        : language.http(JSON.stringify({ url: SITES[0], modules: topic.modules }));
  return { language, topic, title: `${topic.title} in ${language.name}`, code, checked: SYNTAX_CHECKED.includes(language.slug) };
}

export function pageToMarkdown(page: DetailsPage): string {
  const { language, topic, code } = page;
  const http = topic.shape === 'http';
  return [
    `# ${page.title}`,
    '',
    topic.summary,
    '',
    '## You need',
    '',
    ...(http ? [] : ['- Node.js 20 or newer (it provides `npx`, which downloads Sightline)']),
    `- ${language.needs}`,
    '',
    `## Code: \`${language.file}\``,
    '',
    `\`\`\`${language.fence}`,
    code,
    '```',
    '',
    `Run it with: \`${language.start}\``,
    ...(topic.note ? ['', `> ${topic.note}`] : []),
    ...(page.checked ? [] : ['', '> This example has not been run or syntax-checked automatically. If it fails, please open an issue.']),
    '',
  ].join('\n');
}

export function languageIndex(language: Language, link: (t: Topic) => string = (t) => `${t.slug}.md`): string {
  const lines = [`# Sightline from ${language.name}`, '', language.needs, '', `${TOPICS.length} tasks:`];
  let group = '';
  for (const t of TOPICS) {
    if (t.group !== group) { group = t.group; lines.push('', `## ${group}`, ''); }
    lines.push(`- [${t.title}](${link(t)})`);
  }
  return `${lines.join('\n')}\n`;
}

/** The text behind `sightline details [language] [task]` and the MCP get_details tool. */
export function detailsText(languageName?: string, topicName?: string): string {
  if (!languageName) {
    return [
      'Sightline details: how to use it from your language.',
      '',
      'Sightline is a Node.js program. It audits any website, whatever that site is built with.',
      'Other languages start it as a child process or call the HTTP API.',
      '',
      `Languages (${LANGUAGES.length}): ${LANGUAGES.map((l) => l.slug).join(', ')}`,
      '',
      'sightline details <language>           list the tasks',
      'sightline details <language> <task>    show the code',
    ].join('\n');
  }
  const language = findLanguage(languageName);
  if (!language) throw new Error(`Unknown language "${languageName}". Choose one of: ${LANGUAGES.map((l) => l.slug).join(', ')}`);
  if (!topicName) {
    return [`Sightline from ${language.name}. ${language.needs}`, '', ...TOPICS.map((t) => `  ${t.slug.padEnd(24)} ${t.title}`), '', `sightline details ${language.slug} <task>`].join('\n');
  }
  const topic = findTopic(topicName);
  if (!topic) throw new Error(`Unknown task "${topicName}". Run: sightline details ${language.slug}`);
  return pageToMarkdown(detailsPage(language, topic));
}
