/**
 * "New" labels. Each one disappears by itself, for one visitor, once that visitor has opened that feature.
 * Opening one never clears another, and every label ends 180 days after launch whether it was opened or not.
 *
 * What is kept: the short names of the opened features, in the visitor's own browser. It is never sent anywhere,
 * and nothing is written until the visitor opens a labelled feature. In the EEA, the UK and Switzerland it is kept
 * for the browser tab only, because longer storage there can need consent.
 */
import { INDEXING_URL } from './content';

export interface NewFeature { id: string; href: string; /** Launch day, YYYY-MM-DD. */ since: string }

export const NEW_FEATURES: NewFeature[] = [
  { id: 'package', href: '/package', since: '2026-12-10' },
  { id: 'og-checker', href: '/tools/og-checker', since: '2026-12-10' },
  { id: 'news', href: '/news', since: '2026-12-21' },
  { id: 'google-indexing', href: INDEXING_URL, since: '2026-12-26' },
];

export const SEEN_KEY = 'sl.newSeen';
const NEW_FOR_DAYS = 180;

/** Overseas and island zones that follow EEA rules but are not named Europe/…. */
const EEA_ZONES = new Set([
  'Atlantic/Reykjavik', 'Atlantic/Canary', 'Atlantic/Madeira', 'Atlantic/Azores', 'Atlantic/Faroe', 'Asia/Nicosia', 'Asia/Famagusta',
  'Africa/Ceuta', 'America/Cayenne', 'America/Guadeloupe', 'America/Martinique', 'America/Marigot', 'Indian/Reunion', 'Indian/Mayotte',
]);

/** True for European time zones, and when the zone is unknown: the careful choice. */
export const keepForTabOnly = (timeZone: string | undefined): boolean =>
  !timeZone || /^(Europe|Arctic)\//.test(timeZone) || EEA_ZONES.has(timeZone);

/** The labelled feature a link or page address belongs to, or null. */
export function featureFor(address: string, origin: string): NewFeature | null {
  try {
    const at = new URL(address, origin);
    const path = (u: URL) => u.origin + (u.pathname.replace(/\/+$/, '') || '/');
    return NEW_FEATURES.find((f) => path(new URL(f.href, origin)) === path(at)) ?? null;
  } catch { return null; }
}

/** Reads the stored list; anything damaged or no longer labelled is ignored. */
export function parseSeen(raw: string | null): string[] {
  try {
    const list: unknown = JSON.parse(raw ?? '[]');
    return Array.isArray(list) ? NEW_FEATURES.map((f) => f.id).filter((id) => list.includes(id)) : [];
  } catch { return []; }
}

export function isNew(feature: NewFeature, seen: string[], now: Date): boolean {
  const age = now.getTime() - Date.parse(`${feature.since}T00:00:00Z`);
  return !seen.includes(feature.id) && age < NEW_FOR_DAYS * 24 * 3600 * 1000;
}
