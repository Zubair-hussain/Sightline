import { submitIndexNow } from '@engine/intelligence';
import { json, readJson } from '@/lib/server';
import { failure, ownerOnly } from '@/lib/intelligence';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** POST { urls: string[], confirm: true } (owner only) -> notifies IndexNow search engines that these URLs changed. */
export async function POST(req: Request): Promise<Response> {
  const denied = ownerOnly(req); if (denied) return denied;
  const key = process.env.INDEXNOW_KEY;
  if (!key) return json({ error: 'INDEXNOW_KEY is not set.' }, 503);
  let body: { urls?: string[]; confirm?: boolean };
  try { body = await readJson(req, 20_000); } catch { return json({ error: 'Invalid JSON' }, 400); }
  if (body.confirm !== true) return json({ error: 'Send confirm: true to submit these URLs to search engines.' }, 400);
  try { return json(await submitIndexNow(Array.isArray(body.urls) ? body.urls.map(String) : [], key)); } catch (e) { return failure(e); }
}
