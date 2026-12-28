/** Icon addresses browsers ask for, and the ending of the file in public/servers that answers them. */
const FILES: Record<string, string> = { '/favicon.ico': '.ico', '/icon.svg': '.svg', '/apple-touch-icon.png': '.png' };
/** Which host runs this replica, read from its address. Only the icon depends on it. */
const REPLICAS: [RegExp, string][] = [[/-api-1\b/, 'vercel-1'], [/-api-2\b/, 'vercel-2'], [/\.netlify\.app$/, 'netlify'], [/\.onrender\.com$/, 'render'], [/\.on\.aws$/, 'aws']];

/** The icon file for a request to an API replica, or null when it asks for something else. */
export function replicaIcon(host: string, path: string): string | null {
  if (!Object.hasOwn(FILES, path)) return null;
  const name = REPLICAS.find(([pattern]) => pattern.test(host.split(':')[0]))?.[1] ?? 'server';
  return `/servers/${name}${FILES[path]}`;
}
