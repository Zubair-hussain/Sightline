import { NextResponse } from 'next/server';
import { explain } from '@/lib/explain';
import { simulate } from '@/lib/simulate';
import { buildIndex, search } from '@/lib/bm25';
import { toSerp } from '@/lib/snippet';
import { buildTrace } from '@/lib/trace';
import { parseInput } from '@/lib/validate';

export const dynamic = 'force-dynamic';

/** The largest accepted simulation is 40 pages of 20,000 characters, up to 2.4 MB in scripts such as Chinese. */
const MAX_BODY = 4 * 1024 * 1024;

/** Reads a request body, or gives null as soon as it is larger than `max` bytes. */
async function readText(req: Request, max: number): Promise<string | null> {
  if (!req.body) return '';
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = req.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return Buffer.concat(chunks).toString('utf8');
    size += value.byteLength;
    if (size > max) { await reader.cancel(); return null; }
    chunks.push(value);
  }
}

/** Runs the whole simulation in memory. Nothing is stored and nothing leaves this server. */
export async function POST(req: Request) {
  let body: unknown;
  try {
    const text = await readText(req, MAX_BODY);
    if (text === null) return NextResponse.json({ error: 'That is too much text for one simulation.' }, { status: 413 });
    body = JSON.parse(text);
  } catch { return NextResponse.json({ error: 'Send JSON.' }, { status: 400 }); }
  const input = parseInput(body);
  if ('error' in input) return NextResponse.json(input, { status: 400 });
  const result = simulate(input.docs, input.queries, input.searches, input.seed);
  const index = buildIndex(input.docs);
  const serps = Object.fromEntries(input.queries.map((q) => [q, search(index, q, 10).map((h) => toSerp(h.doc, q, h.position))]));
  const explanations = explain(input.docs, input.queries, result);
  return NextResponse.json({ result, explanations, serps, trace: buildTrace(input.docs, input.queries, result, explanations) });
}
