import type { Config } from '@netlify/functions';
import { liveDeps } from '../../lib/runtime.js';
import { unsubscribe, unsubscribePage } from '../../lib/handlers.js';
import { fromEdge } from '../../lib/gate.js';

export default async (req: Request): Promise<Response> => {
  let deps;
  try { deps = liveDeps(); } catch { return new Response('Not available', { status: 503 }); }
  if (!fromEdge(req, deps.env.originSecret)) return new Response('Not found', { status: 404 });
  const token = new URL(req.url).searchParams.get('token') ?? '';
  // GET only shows a button, so a mail scanner opening the link cannot unsubscribe anyone. POST does it (also used by one-click unsubscribe).
  const out = req.method === 'POST' ? await unsubscribe(token, deps) : unsubscribePage(token, deps);
  return new Response(out.body as string, { status: out.status, headers: { ...out.headers, 'referrer-policy': 'no-referrer' } });
};

export const config: Config = { path: '/api/weekly/unsubscribe', method: ['GET', 'POST'] };
