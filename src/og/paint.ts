/**
 * Asks Google's Nano Banana 3 for the picture behind a card. Used by the Netlify function (through Netlify's AI Gateway)
 * and by the package when someone uses their own Gemini key. The words are never sent to be drawn: Sightline adds them after.
 */
export const PAINT_MODEL = 'gemini-nano-banana-3';
export const PAINT_SIZES = { og: '16:9', x: '16:9', linkedin: '16:9', square: '1:1', portrait: '4:5', story: '9:16', pinterest: '2:3' } as const;
export type PaintSize = keyof typeof PAINT_SIZES;

export interface PaintRequest {
  title: string;
  /** What the picture should show. */
  prompt?: string;
  size?: PaintSize;
  /** Where the words will go, so that part stays calm. */
  words?: 'left' | 'right' | 'bottom' | 'middle';
  colour?: string;
  /** To change a picture: the picture and what to change. */
  picture?: string;
  change?: string;
}

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max) : '');

/** Keeps only what is allowed, or says what is wrong. */
export function checkPaint(body: unknown): { ok: true; value: PaintRequest } | { ok: false; error: string } {
  if (!body || typeof body !== 'object') return { ok: false, error: 'Invalid request' };
  const b = body as Record<string, unknown>;
  const title = text(b.title, 200); const prompt = text(b.prompt, 400); const change = text(b.change, 300);
  if (!title) return { ok: false, error: 'Enter a title first.' };
  const size = typeof b.size === 'string' && Object.hasOwn(PAINT_SIZES, b.size) ? b.size as PaintSize : 'og';
  const words = (['left', 'right', 'bottom', 'middle'] as const).find((w) => w === b.words) ?? 'left';
  const colour = typeof b.colour === 'string' && /^#[0-9a-f]{6}$/i.test(b.colour) ? b.colour : undefined;
  let picture: string | undefined;
  if (b.picture !== undefined) {
    if (typeof b.picture !== 'string' || b.picture.length > 2_800_000 || !/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/]+=*$/i.test(b.picture)) return { ok: false, error: 'Use a PNG, JPEG or WebP picture of up to 2 MB.' };
    if (!change) return { ok: false, error: 'Say what to change in the picture.' };
    picture = b.picture;
  }
  return { ok: true, value: { title, prompt: prompt || undefined, size, words, colour, picture, change: picture ? change : undefined } };
}

export function paintPrompt(r: PaintRequest): string {
  const space = { left: 'the left half', right: 'the right half', bottom: 'the lower half', middle: 'the middle' }[r.words ?? 'left'];
  const rules = `Do not draw any text, letters, numbers, logos or watermarks. Keep ${space} calm and uncluttered, because words are placed there later.`;
  if (r.picture) return `Change this picture: ${r.change}. Keep everything else exactly as it is. ${rules}`;
  return `Create the background picture for a link preview of a web page titled "${r.title.replace(/"/g, "'")}". ${r.prompt ? `The picture should show: ${r.prompt}.` : 'Show one clear, striking scene or object that fits the title.'} ${r.colour ? `Build the colours around ${r.colour}.` : ''} Professional, sharp, well lit, with one main subject on the other side. ${rules}`.replace(/ {2,}/g, ' ');
}

export class PaintError extends Error { constructor(message: string, readonly status: number) { super(message); } }

/** One picture from Google. `base` is Netlify's AI Gateway or Google itself. */
export async function paint(r: PaintRequest, api: { key: string; base?: string; fetcher?: typeof fetch; timeout?: number }): Promise<string> {
  const base = (api.base || 'https://generativelanguage.googleapis.com').replace(/\/+$/, '');
  const parts: unknown[] = [{ text: paintPrompt(r) }];
  if (r.picture) { const [head, data] = r.picture.split(',', 2) as [string, string]; parts.push({ inlineData: { mimeType: head.slice(5, head.indexOf(';')), data } }); }
  let res: Response;
  try {
    res = await (api.fetcher ?? fetch)(`${base}/v1beta/models/${PAINT_MODEL}:generateContent`, {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': api.key }, signal: AbortSignal.timeout(api.timeout ?? 55_000),
      body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: PAINT_SIZES[r.size ?? 'og'], imageSize: '1K' } } }),
    });
  } catch { throw new PaintError('Nano Banana 3 took too long. Please try again.', 504); }
  if (!res.ok) {
    await res.body?.cancel();
    throw new PaintError(res.status === 429 ? 'Nano Banana 3 is busy or its limit is used up. Please try later.' : res.status === 401 || res.status === 403 ? 'Google did not accept the key.' : `Nano Banana 3 could not make the picture (${res.status}).`, res.status === 429 ? 429 : 502);
  }
  const out = await res.json() as { candidates?: { finishReason?: string; content?: { parts?: { thought?: boolean; inlineData?: { mimeType?: string; data?: string } }[] } }[]; promptFeedback?: { blockReason?: string } };
  const image = out.candidates?.[0]?.content?.parts?.filter((p) => !p.thought && p.inlineData?.data).at(-1)?.inlineData;
  if (!image || !/^image\/(png|jpeg|webp)$/.test(image.mimeType ?? '')) throw new PaintError('Nano Banana 3 did not make this picture. Describe it in another way.', 422);
  return `data:${image.mimeType};base64,${image.data}`;
}
