/**
 * Ranking Intelligence configuration. Every key is read from the server's environment and never
 * sent to a browser; the status endpoint only says whether each one is set.
 */
export interface IntelligenceEnv {
  GOOGLE_PSI_API_KEY?: string;
  BING_WEBMASTER_API_KEY?: string;
  INDEXNOW_KEY?: string;
  GOOGLE_OAUTH_CLIENT_ID?: string;
  GOOGLE_OAUTH_CLIENT_SECRET?: string;
  GOOGLE_OAUTH_REDIRECT_URI?: string;
  SESSION_SECRET?: string;
  GOOGLE_CSE_API_KEY?: string;
  GOOGLE_CSE_ID?: string;
  SERPAPI_KEY?: string;
  BRAVE_SEARCH_API_KEY?: string;
  GOOGLE_ADS_DEVELOPER_TOKEN?: string;
  APIFY_TOKEN?: string;
}

export type IntegrationId = 'serp' | 'psi' | 'bing' | 'indexnow' | 'searchConsole' | 'amazon' | 'googleAds';

export interface IntegrationStatus {
  id: IntegrationId;
  name: string;
  configured: boolean;
  /** Whether Sightline can call it today, or it is reserved for a later phase. */
  available: boolean;
  env: string[];
  provides: string;
  access: string;
}

const present = (v: string | undefined) => !!v && v.trim().length > 0;

export function integrationStatus(env: IntelligenceEnv = process.env as IntelligenceEnv): IntegrationStatus[] {
  return [
    { id: 'serp', name: 'Search results (titles and descriptions)', configured: present(env.GOOGLE_CSE_API_KEY) && present(env.GOOGLE_CSE_ID) || present(env.SERPAPI_KEY) || present(env.BRAVE_SEARCH_API_KEY), available: true, env: ['GOOGLE_CSE_API_KEY + GOOGLE_CSE_ID', 'SERPAPI_KEY', 'BRAVE_SEARCH_API_KEY'], provides: 'The real titles and descriptions of the top results for a phrase, and what they have in common', access: 'Use one: Google Programmable Search (official, small free daily quota), SerpAPI (paid) or Brave Search (free tier)' },
    { id: 'psi', name: 'PageSpeed Insights', configured: present(env.GOOGLE_PSI_API_KEY), available: true, env: ['GOOGLE_PSI_API_KEY'], provides: 'Performance score and Core Web Vitals from Google', access: 'Free quota; an API key raises the limit' },
    { id: 'bing', name: 'Bing Webmaster', configured: present(env.BING_WEBMASTER_API_KEY), available: true, env: ['BING_WEBMASTER_API_KEY'], provides: 'Search queries, impressions and clicks for sites you verified in Bing Webmaster Tools', access: 'Free; the site must be verified' },
    { id: 'indexnow', name: 'IndexNow', configured: present(env.INDEXNOW_KEY), available: true, env: ['INDEXNOW_KEY'], provides: 'Tell Bing, Yandex and other participating engines that pages changed', access: 'Free; host the key file on your site' },
    { id: 'searchConsole', name: 'Google Search Console', configured: present(env.GOOGLE_OAUTH_CLIENT_ID) && present(env.GOOGLE_OAUTH_CLIENT_SECRET) && present(env.GOOGLE_OAUTH_REDIRECT_URI) && present(env.SESSION_SECRET), available: true, env: ['GOOGLE_OAUTH_CLIENT_ID', 'GOOGLE_OAUTH_CLIENT_SECRET', 'GOOGLE_OAUTH_REDIRECT_URI', 'SESSION_SECRET'], provides: 'Impressions, clicks, CTR and positions, and URL indexing status for sites you own', access: 'Free; each user signs in with Google (read-only) and sees only their own sites' },
    { id: 'amazon', name: 'Amazon listings (Apify)', configured: present(env.APIFY_TOKEN), available: true, env: ['APIFY_TOKEN'], provides: 'A score and fixes for an Amazon product page: title, bullet points, images, availability and rating', access: 'Paid per product through your own Apify account' },
    { id: 'googleAds', name: 'Google Ads Keyword Planner', configured: present(env.GOOGLE_ADS_DEVELOPER_TOKEN), available: false, env: ['GOOGLE_ADS_DEVELOPER_TOKEN'], provides: 'Keyword ideas, search volume and cost per click', access: 'Needs a Google Ads developer token that Google must approve. Planned' },
  ];
}
