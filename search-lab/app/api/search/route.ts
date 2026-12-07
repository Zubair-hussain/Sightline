import { NextResponse } from 'next/server';
import { SAMPLE_DOCS } from '@/lib/corpus';
import { buildIndex, search } from '@/lib/bm25';
import { toSerp } from '@/lib/snippet';

export const dynamic = 'force-dynamic';
const index = buildIndex(SAMPLE_DOCS);

/** GET /api/search?q=seo+audit: the beta index's results page for the sample pages. */
export function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get('q') ?? '').slice(0, 120);
  return NextResponse.json({ query: q, results: q ? search(index, q, 10).map((h) => toSerp(h.doc, q, h.position)) : [] });
}
