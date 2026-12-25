import { NextResponse } from 'next/server';
import { explain } from '@/lib/explain';
import { simulate } from '@/lib/simulate';
import { buildIndex, search } from '@/lib/bm25';
import { toSerp } from '@/lib/snippet';
import { buildTrace } from '@/lib/trace';
import { parseInput } from '@/lib/validate';

export const dynamic = 'force-dynamic';

/** Runs the whole simulation in memory. Nothing is stored and nothing leaves this server. */
export async function POST(req: Request) {
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Send JSON.' }, { status: 400 }); }
  const input = parseInput(body);
  if ('error' in input) return NextResponse.json(input, { status: 400 });
  const result = simulate(input.docs, input.queries, input.searches, input.seed);
  const index = buildIndex(input.docs);
  const serps = Object.fromEntries(input.queries.map((q) => [q, search(index, q, 10).map((h) => toSerp(h.doc, q, h.position))]));
  const explanations = explain(input.docs, input.queries, result);
  return NextResponse.json({ result, explanations, serps, trace: buildTrace(input.docs, input.queries, result, explanations) });
}
