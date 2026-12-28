import type { CheerioAPI } from 'cheerio';
import { detectStack } from './og-preview';

/** Languages a platform is normally written in, so an AI agent knows what kind of code to expect. */
const PLATFORM_CODE: Record<string, string[]> = {
  wordpress: ['PHP'], drupal: ['PHP'], joomla: ['PHP'], magento: ['PHP'], shopify: ['Liquid'], ghost: ['Handlebars'], angular: ['TypeScript'],
};
/** Names servers send in X-Powered-By, compared as whole words. */
const POWERED_BY = new Map([['php', 'PHP'], ['asp.net', 'C# (ASP.NET)'], ['express', 'Node.js (Express)'], ['phusion', 'Ruby']]);

/** Response headers that only one host or CDN sends. */
const HOSTS: [string, string][] = [
  ['x-vercel-id', 'Vercel'], ['x-nf-request-id', 'Netlify'], ['x-render-origin-server', 'Render'], ['fly-request-id', 'Fly.io'],
  ['x-github-request-id', 'GitHub Pages'], ['x-amz-cf-id', 'Amazon CloudFront'], ['cf-ray', 'Cloudflare'],
];

/** What can be told about a site from one public page: where it lives, its languages and what it is built with. No network calls. */
export function siteProfile(page: { $: CheerioAPI; html: string; headers: Record<string, string>; finalUrl: string }): SL.SiteProfile {
  const { $, html, headers } = page;
  const { platform, theme, builtWith } = detectStack({ $, html, headers });
  const known = platform.id !== 'unknown';

  const languages = new Set<string>();
  const add = (v: string | undefined) => { const x = (v || '').trim(); if (/^[a-z]{2,3}([-_][a-z0-9]{2,8})*$/i.test(x)) languages.add(x.toLowerCase()); };
  add($('html').attr('lang'));
  $('link[rel="alternate" i][hreflang]').each((_, el) => add($(el).attr('hreflang')));

  const code = new Set<string>(['HTML']);
  if ($('link[rel="stylesheet" i], style, [style]').length) code.add('CSS');
  if ($('script').not('[type="application/ld+json"]').length) code.add('JavaScript');
  for (const c of PLATFORM_CODE[platform.id] ?? []) code.add(c);
  for (const word of (headers['x-powered-by'] || '').toLowerCase().split(/[\s,;/]+/)) {
    const name = POWERED_BY.get(word);
    if (name) code.add(name);
  }

  return {
    root: new URL(page.finalUrl).origin,
    languages: [...languages].slice(0, 300),
    code: [...code],
    platform: known ? platform.name : '',
    evidence: known ? platform.evidence.slice(0, 3) : [],
    theme: theme ? `${theme.name}${theme.version ? ` ${theme.version}` : ''}` : '',
    builtWith,
    hosting: HOSTS.filter(([h]) => headers[h]).map(([, name]) => name),
  };
}
