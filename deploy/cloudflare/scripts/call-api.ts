/**
 * Calls one backend with a signed request. For the owner: the subdomains answer nobody else.
 *   IMAM_KEY=… node scripts/call-api.ts server /api/og '{"url":"hello.com"}'
 * Set INTELLIGENCE_TOKEN as well for the Amazon, Bing, IndexNow and results-page routes.
 */
import { IMAM_HEADER, signRequest } from '../src/imam.ts';

const [host, path, json] = process.argv.slice(2);
const key = process.env.IMAM_KEY;
if (!key || !host || !path?.startsWith('/')) {
  console.error('Usage: IMAM_KEY=… node scripts/call-api.ts <server|amazon|intelligence|weekly> </api/path> [json]');
  process.exit(1);
}
const url = new URL(path, `https://${host}.sightaud.com`);
const method = json === undefined ? 'GET' : 'POST';
const body = json === undefined ? undefined : new TextEncoder().encode(json);
const headers: Record<string, string> = { 'content-type': 'application/json', [IMAM_HEADER]: await signRequest(key, { method, path: url.pathname, ip: '', body }) };
if (process.env.INTELLIGENCE_TOKEN) headers.authorization = `Bearer ${process.env.INTELLIGENCE_TOKEN}`;
const response = await fetch(url, { method, headers, body });
console.log(await response.text());
if (!response.ok) process.exitCode = 1;
