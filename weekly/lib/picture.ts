/**
 * Share pictures by Nano Banana 3 through Netlify's AI Gateway, which gives the function its key by itself.
 * Every picture costs Netlify credits (about 6 each), so it is off until OG_AI=on and stops at a limit per person and per month.
 */
import { createHmac } from 'node:crypto';
import { checkPaint, paint as askGoogle, PaintError, type PaintRequest } from '../../src/og/paint.js';
import { clientIp, fromEdge, sameBody } from './gate.js';

/** Counts that never go over their limit, also when two requests arrive together. */
export interface Counter {
  /** Adds one and gives the new count, or null when the limit is reached. */
  add(key: string, limit: number): Promise<number | null>;
  undo(key: string): Promise<void>;
  read(key: string): Promise<number>;
}
export interface PictureDeps { secret: string; on: boolean; perMonth: number; perPerson: number; count: Counter; paint: (r: PaintRequest) => Promise<string>; now: () => Date }

const MAX_BODY = 3_000_000;
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
const number = (v: string | undefined, normal: number, max: number) => { const n = Number(v); return v?.trim() && Number.isInteger(n) && n >= 0 ? Math.min(n, max) : normal; };

export function pictureDeps(count: Counter, env: NodeJS.ProcessEnv = process.env): PictureDeps {
  const key = env.GEMINI_API_KEY ?? '';
  return {
    secret: env.WEEKLY_ORIGIN_SECRET?.trim() ?? '', on: env.OG_AI?.trim().toLowerCase() === 'on' && Boolean(key),
    perMonth: number(env.OG_AI_PER_MONTH, 20, 5000), perPerson: number(env.OG_AI_PER_PERSON, 2, 100),
    count, now: () => new Date(), paint: (r) => askGoogle(r, { key, base: env.GOOGLE_GEMINI_BASE_URL, timeout: 52_000 }),
  };
}

export async function handlePicture(req: Request, deps: PictureDeps, fallbackIp?: string): Promise<Response> {
  if (!deps.secret) return json(503, { error: 'Pictures by AI are not set up yet.' });
  const hash = await fromEdge(req, deps.secret);
  if (hash === null) return json(404, { error: 'Not found' });
  const day = deps.now().toISOString().slice(0, 10); const month = `month/${day.slice(0, 7)}`;
  // The address itself is never stored, only a code made from it that changes every day.
  const person = `day/${day}/${createHmac('sha256', deps.secret).update(`${day}|${clientIp(req, fallbackIp)}`).digest('hex').slice(0, 24)}`;
  if (req.method === 'GET') {
    if (!deps.on) return json(200, { ready: false, left: 0 });
    const [m, p] = await Promise.all([deps.count.read(month), deps.count.read(person)]);
    const left = Math.max(0, Math.min(deps.perMonth - m, deps.perPerson - p));
    return json(200, { ready: true, left });
  }
  if (!deps.on) return json(503, { error: 'Pictures by AI are switched off right now. The free designs still work.' });
  if (Number(req.headers.get('content-length') || 0) > MAX_BODY) return json(413, { error: 'Request too large' });
  let asked: ReturnType<typeof checkPaint>;
  try {
    const body = await req.text();
    if (body.length > MAX_BODY) return json(413, { error: 'Request too large' });
    if (!await sameBody(body, hash)) return json(400, { error: 'Invalid request' });
    asked = checkPaint(JSON.parse(body));
  } catch { return json(400, { error: 'Invalid request' }); }
  if (!asked.ok) return json(400, { error: asked.error });
  // Counted before the picture is made, so nobody can pass the limit by asking many times at once.
  const mine = await deps.count.add(person, deps.perPerson);
  if (mine === null) return json(429, { error: 'You have used your AI pictures for today. The free designs still work.' });
  const all = await deps.count.add(month, deps.perMonth);
  if (all === null) { await deps.count.undo(person); return json(429, { error: 'All AI pictures for this month are used. The free designs still work.' }); }
  try {
    const picture = await deps.paint(asked.value);
    return json(200, { picture, left: Math.max(0, Math.min(deps.perPerson - mine, deps.perMonth - all)) });
  } catch (e) {
    // Given back only when Google made nothing. A refused or slow picture may still have cost credits, so it stays counted.
    if (e instanceof PaintError && (e.status === 429 || e.status === 502)) await Promise.allSettled([deps.count.undo(person), deps.count.undo(month)]);
    return e instanceof PaintError ? json(e.status, { error: e.message }) : json(502, { error: 'The picture could not be made. Please try again.' });
  }
}
