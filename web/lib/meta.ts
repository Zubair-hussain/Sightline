import type { Metadata } from 'next';

export const TITLE_MAX = 60;
export const DESC_MAX = 155;

/** Cuts text at a word boundary so it never passes `max` characters. */
export function fit(text: string, max: number): string {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max + 1);
  const at = cut.lastIndexOf(' ');
  return cut.slice(0, at > max * 0.6 ? at : max).replace(/[\s,;:.\-–—·|/]+$/, '');
}

/** Title, description, Open Graph and X tags that all stay inside what Google shows (60 and 155 characters). */
export function pageMeta(o: { title: string; description: string; path: string; type?: 'website' | 'article'; image?: string }): Metadata {
  const title = fit(o.title, TITLE_MAX);
  const description = fit(o.description, DESC_MAX);
  const images = [o.image || '/assets/og.png'];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: o.path },
    openGraph: { type: o.type ?? 'website', url: o.path, title, description, images },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}
