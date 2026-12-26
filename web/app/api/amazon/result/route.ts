import { readAmazonRun, type AmazonEnv } from '@engine/intelligence';
import { json, readJson } from '@/lib/server';
import { failure, ownerOnly } from '@/lib/intelligence';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/** POST { runId } (owner only) -> 202 { status: 'running' } until the lookup ends, then { status: 'done', report }. */
export async function POST(req: Request): Promise<Response> {
  const denied = ownerOnly(req); if (denied) return denied;
  let body: { runId?: unknown };
  try { body = await readJson(req, 1_000); } catch { return json({ error: 'Invalid JSON' }, 400); }
  try {
    const result = await readAmazonRun(String(body.runId ?? ''), process.env as AmazonEnv);
    return json(result, result.status === 'done' ? 200 : 202);
  } catch (e) { return failure(e); }
}
