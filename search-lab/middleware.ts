import { NextResponse, type NextRequest } from 'next/server';
import { fromOwnPage, hasPass, passCookie } from '@/lib/imam';

/**
 * Only our own pages may use this API. Browsers say which site a request comes from, and other websites cannot fake that.
 * With IMAM_KEY set, a request also needs the pass that our pages hand out, which stops simple scripts as well.
 */
export async function middleware(request: NextRequest) {
  const key = process.env.IMAM_KEY;
  if (!request.nextUrl.pathname.startsWith('/api/')) {
    const page = NextResponse.next();
    if (key && request.method === 'GET') page.headers.append('set-cookie', await passCookie(key));
    return page;
  }
  const refuse = (error: string) => NextResponse.json({ error }, { status: 401, headers: { 'cache-control': 'no-store' } });
  const proto = request.headers.get('x-forwarded-proto') ?? request.nextUrl.protocol.slice(0, -1);
  if (!fromOwnPage(request.headers, `${proto}://${request.headers.get('host')}`)) return refuse('Unauthorized');
  if (!key || await hasPass(key, request.headers.get('cookie'))) return NextResponse.next();
  const expired = refuse('This page was open for a long time. Please try again.');
  expired.headers.append('set-cookie', await passCookie(key));
  return expired;
}

// Pages and the API; not files, Next.js assets or the health check.
export const config = { matcher: ['/((?!_next/|healthz|.*\\..*).*)'] };
