import type { Config } from '@netlify/functions';
import { liveDeps } from '../../lib/runtime.js';
import { confirm } from '../../lib/handlers.js';
import { fromEdge } from '../../lib/gate.js';

export default async (req: Request): Promise<Response> => {
  let deps;
  try { deps = liveDeps(); } catch { return new Response('Not available', { status: 503 }); }
  if (!fromEdge(req, deps.env.originSecret)) return new Response('Not found', { status: 404 });
  const out = await confirm(new URL(req.url).searchParams.get('token') ?? '', deps);
  return new Response(null, { status: out.status, headers: { ...out.headers, 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' } });
};

export const config: Config = { path: '/api/weekly/confirm', method: 'GET' };
