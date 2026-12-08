import type { Config, Context } from '@netlify/functions';
import { liveDeps } from '../../lib/runtime.js';
import { subscribe } from '../../lib/handlers.js';
import { fromEdge, clientIp } from '../../lib/gate.js';

const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers } });

export default async (req: Request, context: Context): Promise<Response> => {
  let deps;
  try { deps = liveDeps(); } catch { return json(503, { error: 'Weekly reports are not set up yet.' }); }
  if (!fromEdge(req, deps.env.originSecret)) return json(404, { error: 'Not found' });
  let body: unknown;
  try {
    const text = await req.text();
    if (text.length > 4000) return json(413, { error: 'Request too large' });
    body = JSON.parse(text);
  } catch { return json(400, { error: 'Invalid request' }); }
  const out = await subscribe({ body, ip: clientIp(req, context.ip) }, deps);
  return json(out.status, out.body, out.headers);
};

export const config: Config = { path: '/api/weekly/subscribe', method: 'POST' };
