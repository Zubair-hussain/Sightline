import { liveDeps } from './runtime.js';
import { subscribe, type Deps } from './handlers.js';
import { fromEdge, clientIp, sameBody } from './gate.js';

/** The request handling every host shares, so the Netlify and Vercel copies behave the same. */
const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers } });

const MAX_BODY = 4000;

export async function handleSubscribe(req: Request, fallbackIp?: string, make: () => Deps = liveDeps): Promise<Response> {
  let deps: Deps;
  try { deps = make(); } catch { return json(503, { error: 'Weekly reports are not set up yet.' }); }
  const hash = await fromEdge(req, deps.env.originSecret);
  if (hash === null) return json(404, { error: 'Not found' });
  if (Number(req.headers.get('content-length') || 0) > MAX_BODY) return json(413, { error: 'Request too large' });
  let body: unknown;
  try {
    const text = await req.text();
    if (text.length > MAX_BODY) return json(413, { error: 'Request too large' });
    if (!await sameBody(text, hash)) return json(400, { error: 'Invalid request' });
    body = JSON.parse(text);
  } catch { return json(400, { error: 'Invalid request' }); }
  const out = await subscribe({ body, ip: clientIp(req, fallbackIp) }, deps);
  return json(out.status, out.body, out.headers);
}

/** Ready only when every setting is present. Never says which one is missing. */
export function handleHealth(make: () => Deps = liveDeps): Response {
  try { make(); return json(200, { status: 'ok', service: 'sightline-weekly' }); }
  catch { return json(503, { status: 'unavailable', service: 'sightline-weekly' }); }
}
