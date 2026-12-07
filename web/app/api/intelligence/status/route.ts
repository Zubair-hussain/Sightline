import { integrationStatus } from '@engine/intelligence';
import { json } from '@/lib/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Which integrations have their keys set. Never returns a key. */
export function GET(): Response {
  return json({ integrations: integrationStatus(), ownerRoutes: !!process.env.INTELLIGENCE_TOKEN });
}
