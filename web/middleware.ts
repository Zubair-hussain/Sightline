import { NextResponse, type NextRequest } from 'next/server';
import { sameSecret } from '@/lib/secret';
import { checkRequest, IMAM_HEADER } from '@/lib/imam';
import { replicaIcon } from '@/lib/replica-icon';

const apiPaths = new Set(['/api/audit', '/api/config', '/api/report-html', '/api/testcases', '/api/sitemap', '/api/og', '/api/amazon/listing', '/api/amazon/result']);

/** A signed request (lib/imam.ts). The plain key is only for a router that has not been updated yet. */
async function fromRouter(request: NextRequest, secret: string): Promise<boolean> {
  const header = request.headers.get(IMAM_HEADER);
  if (!header) return sameSecret(request.headers.get('x-sightline-origin-key'), secret);
  return await checkRequest(secret, header, { method: request.method, path: request.nextUrl.pathname, ip: request.headers.get('x-sightline-client-ip') ?? '' }) !== null;
}

/** API replicas expose no frontend and accept API calls only from our edge router. */
export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const apiOnly = process.env.SIGHTLINE_API_ONLY === '1';
  const secret = process.env.SIGHTLINE_ORIGIN_SECRET;
  if (path === '/healthz') return NextResponse.next();
  if (apiOnly) {
    const icon = replicaIcon(request.headers.get('host') ?? '', path);
    if (icon) return NextResponse.rewrite(new URL(icon, request.url));
  }
  if (apiOnly && !apiPaths.has(path) && !path.startsWith('/api/intelligence/')) return new NextResponse('Not found', { status: 404 });
  if (path.startsWith('/api/')) {
    if (apiOnly && !secret) return NextResponse.json({ error: 'API replica is not configured' }, { status: 503 });
    if (secret && !(await fromRouter(request, secret))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: { 'cache-control': 'no-store' } });
    }
  }
  return NextResponse.next();
}

export const config = { matcher: ['/:path*'] };
