import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/content';

/** Named so the allow rule is explicit for crawlers that only read their own group. */
const NAMED_CRAWLERS = ['Googlebot', 'Google-Extended', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Applebot', 'Applebot-Extended'] as const;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/api/'] },
      // Search and AI-answer crawlers are welcome on every public page (guides, blog, llms.txt).
      { userAgent: [...NAMED_CRAWLERS], allow: '/', disallow: ['/api/'] },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
