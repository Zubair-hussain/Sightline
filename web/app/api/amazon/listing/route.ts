import { parseAmazonProduct, startAmazonRun, type AmazonEnv } from '@engine/intelligence';
import { json, readJson } from '@/lib/server';
import { failure, ownerOnly } from '@/lib/intelligence';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

// Every run costs money, so asking about the same product again within an hour returns the same run.
const recent = new Map<string, { at: number; runId: string }>();
const TTL = 60 * 60 * 1000;

/**
 * POST { product, marketplace? } (owner only) -> { runId, product }.
 * `product` is an Amazon product link or an ASIN. Collect the audit with POST /api/amazon/result.
 */
export async function POST(req: Request): Promise<Response> {
  const denied = ownerOnly(req); if (denied) return denied;
  let body: { product?: unknown; marketplace?: unknown; fresh?: unknown };
  try { body = await readJson(req, 4_000); } catch { return json({ error: 'Invalid JSON' }, 400); }
  try {
    const product = parseAmazonProduct(String(body.product ?? ''), typeof body.marketplace === 'string' ? body.marketplace : 'com');
    const hit = recent.get(product.url);
    if (hit && body.fresh !== true && Date.now() - hit.at < TTL) return json({ runId: hit.runId, product, reused: true });
    const runId = await startAmazonRun(product, process.env as AmazonEnv);
    if (recent.size > 200) recent.clear();
    recent.set(product.url, { at: Date.now(), runId });
    return json({ runId, product, reused: false }, 202);
  } catch (e) { return failure(e); }
}
