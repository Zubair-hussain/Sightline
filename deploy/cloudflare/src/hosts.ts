/**
 * One subdomain per backend, for scripts and servers that call the API directly. All of them reach this Worker, and
 * each answers only its own paths, and only to requests signed with IMAM_KEY (see lock.ts), so a mistake or an attack on one address cannot use another backend.
 *
 * The website itself keeps calling /api/… on sightaud.com: same-origin requests need no CORS, and the pages keep
 * their strict connect-src. No subdomain sends CORS headers, so other websites cannot read these APIs from a browser.
 *
 * search-lab.<domain> is not here. It is a separate app whose DNS points straight at its own host.
 */
/** Icon addresses browsers ask for, and the ending of the file that answers them (web/public/servers/<id>…). */
export const ICONS: Record<string, string> = { '/favicon.ico': '.ico', '/icon.svg': '.svg', '/apple-touch-icon.png': '.png' };

export interface Service { name: string; endpoints: string[] }

export const SERVICES: Record<string, Service> = {
  server: { name: 'Audit API', endpoints: ['/api/config', '/api/audit', '/api/report-html', '/api/testcases', '/api/sitemap', '/api/og'] },
  amazon: { name: 'Amazon listing API', endpoints: ['/api/amazon/listing', '/api/amazon/result'] },
  // The Google sign-in routes are left out: their cookies and return address belong to the main domain.
  intelligence: {
    name: 'Ranking Intelligence API',
    endpoints: ['status', 'psi', 'bing', 'indexnow', 'readiness', 'serp'].map((name) => `/api/intelligence/${name}`),
  },
  weekly: { name: 'Weekly report API', endpoints: ['/api/weekly/subscribe'] },
};

/** The backend a hostname belongs to; null for the website, workers.dev and local development. */
export function serviceFor(hostname: string, canonicalHost: string | undefined): (Service & { id: string }) | null {
  if (!canonicalHost || !hostname.endsWith(`.${canonicalHost}`)) return null;
  const id = hostname.slice(0, -canonicalHost.length - 1);
  return Object.hasOwn(SERVICES, id) ? { id, ...SERVICES[id] } : null;
}
