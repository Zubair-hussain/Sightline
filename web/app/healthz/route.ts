import { MAX_CONCURRENT } from '@/lib/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export function GET(): Response {
  return Response.json({ status: 'ok', service: 'sightline-api', imam: 1, maxConcurrent: MAX_CONCURRENT, commit: process.env.SIGHTLINE_COMMIT }, {
    headers: { 'cache-control': 'no-store' },
  });
}
