/** Gets a picture by Nano Banana 3: with the user's own Gemini key, or from Sightline's small shared allowance. */
import { paint, type PaintRequest } from '../og/paint';
import { VERSION } from './index';

const SITE = 'https://sightaud.com';
export type AppName = 'mac' | 'linux' | 'package';
export interface Painted { picture: string; left?: number }

export async function paintPicture(r: PaintRequest, options: { app: AppName; key?: string; site?: string; fetcher?: typeof fetch }): Promise<Painted> {
  const get = options.fetcher ?? fetch; const site = options.site ?? SITE;
  if (options.key) return { picture: await paint(r, { key: options.key, fetcher: options.fetcher }) };
  // The page hands out the same short-lived pass that every visitor's browser gets.
  let res: Response;
  try {
    const page = await get(`${site}/privacy`, { signal: AbortSignal.timeout(15_000) }); await page.body?.cancel();
    const cookie = page.headers.getSetCookie().map((c) => c.split(';', 1)[0]).join('; ');
    res = await get(`${site}/api/og-image`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-sightline-app': `${options.app}/${VERSION}`, cookie }, body: JSON.stringify(r), signal: AbortSignal.timeout(65_000) });
  } catch { throw new Error('The AI picture service could not be reached. The free designs work without it.'); }
  const body = await res.json().catch(() => ({})) as { picture?: string; left?: number; error?: string };
  if (!res.ok || !body.picture) throw new Error(body.error || 'AI pictures are not available right now. The free designs still work.');
  return { picture: body.picture, left: body.left };
}
