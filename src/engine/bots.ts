/** The bots that decide how a page shows up in search, in AI answers and in link previews. */
export interface Bot {
  name: string;
  kind: 'search' | 'ai' | 'share';
  /** Names it answers to in robots.txt, most specific first. */
  tokens: string[];
  userAgent: string;
}

const like = (rest: string) => `Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ${rest})`;

export const BOTS: Bot[] = [
  { name: 'Googlebot', kind: 'search', tokens: ['googlebot'], userAgent: `${like('Googlebot/2.1; +http://www.google.com/bot.html')} Chrome/130.0.0.0 Safari/537.36` },
  { name: 'Bingbot', kind: 'search', tokens: ['bingbot'], userAgent: `${like('bingbot/2.0; +http://www.bing.com/bingbot.htm')} Chrome/130.0.0.0 Safari/537.36` },
  // Apple follows the Googlebot rules when a robots.txt does not name Applebot.
  { name: 'Applebot', kind: 'search', tokens: ['applebot', 'googlebot'], userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15 (Applebot/0.1; +http://www.apple.com/go/applebot)' },
  { name: 'GPTBot', kind: 'ai', tokens: ['gptbot'], userAgent: like('GPTBot/1.2; +https://openai.com/gptbot') },
  { name: 'OAI-SearchBot', kind: 'ai', tokens: ['oai-searchbot'], userAgent: like('OAI-SearchBot/1.0; +https://openai.com/searchbot') },
  { name: 'ClaudeBot', kind: 'ai', tokens: ['claudebot'], userAgent: like('ClaudeBot/1.0; +claudebot@anthropic.com') },
  { name: 'PerplexityBot', kind: 'ai', tokens: ['perplexitybot'], userAgent: like('PerplexityBot/1.0; +https://perplexity.ai/perplexitybot') },
  { name: 'Facebook', kind: 'share', tokens: ['facebookexternalhit'], userAgent: 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)' },
  { name: 'LinkedIn', kind: 'share', tokens: ['linkedinbot'], userAgent: 'LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)' },
  { name: 'X (Twitter)', kind: 'share', tokens: ['twitterbot'], userAgent: 'Twitterbot/1.0' },
  { name: 'WhatsApp', kind: 'share', tokens: ['whatsapp'], userAgent: 'WhatsApp/2.23.20.0' },
  { name: 'Slack', kind: 'share', tokens: ['slackbot-linkexpanding', 'slackbot'], userAgent: 'Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)' },
  { name: 'Discord', kind: 'share', tokens: ['discordbot'], userAgent: 'Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)' },
];
