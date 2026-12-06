import { rankingReadiness } from '@engine/intelligence';
import { json, readJson } from '@/lib/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** POST { report } -> Sightline's ranking-readiness estimate for an audit report you already have. */
export async function POST(req: Request): Promise<Response> {
  let body: { report?: SL.Report };
  try { body = await readJson(req, 2_000_000); } catch { return json({ error: 'Invalid JSON' }, 400); }
  if (!body.report || typeof body.report !== 'object' || typeof body.report.categories !== 'object') return json({ error: 'report is required.' }, 400);
  return json(rankingReadiness(body.report));
}
