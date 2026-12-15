/**
 * When a subscriber wants the weekly report: the weekday they asked for and the time, rounded to the nearest hour.
 * 5:20 becomes 5 o'clock, but 5:38 and 5:45 become 6 o'clock, in the AM or PM the visitor chose.
 */
import type { Checked } from './validate.js';

export interface Schedule {
  /** 0 = Sunday … 6 = Saturday. */
  day: number;
  /** 0–23, the rounded hour in the subscriber's own time zone. */
  hour: number;
  /** IANA time zone name, e.g. Europe/London. */
  timezone: string;
}

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function checkDay(raw: unknown): Checked<number> {
  const n = typeof raw === 'number' ? raw : typeof raw === 'string' && /^\d$/.test(raw.trim()) ? Number(raw) : NaN;
  if (Number.isInteger(n) && n >= 0 && n <= 6) return { ok: true, value: n };
  if (typeof raw === 'string') {
    const i = DAY_NAMES.findIndex((d) => d.toLowerCase() === raw.trim().toLowerCase());
    if (i >= 0) return { ok: true, value: i };
  }
  return { ok: false, error: 'Choose the day you want the report.' };
}

/**
 * Accepts "17:20" or "5:20 pm". Minutes of 30 or more round up to the next hour, so 5:38 pm becomes 6 pm.
 * Midnight would move the report to the next day, so anything from 11:30 pm stays at 11 pm on the chosen day.
 */
export function checkTime(raw: unknown): Checked<number> {
  if (typeof raw !== 'string') return { ok: false, error: 'Choose the time you want the report.' };
  const m = /^\s*(\d{1,2}):(\d{2})\s*([ap])?\.?m?\.?\s*$/i.exec(raw);
  if (!m) return { ok: false, error: 'Enter a time such as 5:20 pm.' };
  let h = Number(m[1]); const min = Number(m[2]);
  if (min > 59) return { ok: false, error: 'Enter a time such as 5:20 pm.' };
  if (m[3]) {
    if (h < 1 || h > 12) return { ok: false, error: 'Enter a time such as 5:20 pm.' };
    h = (h % 12) + (m[3].toLowerCase() === 'p' ? 12 : 0);
  } else if (h > 23) return { ok: false, error: 'Enter a time such as 5:20 pm.' };
  return { ok: true, value: Math.min(23, min >= 30 ? h + 1 : h) };
}

/** A valid IANA zone name from the browser, or UTC when it is missing or unknown. */
export function checkTimezone(raw: unknown): string {
  if (typeof raw !== 'string' || !raw.trim() || raw.length > 64) return 'UTC';
  try { new Intl.DateTimeFormat('en', { timeZone: raw.trim() }); return raw.trim(); } catch { return 'UTC'; }
}

/** "Tuesday at 6 pm" */
export function describe(s: Pick<Schedule, 'day' | 'hour'>): string {
  const h12 = s.hour % 12 === 0 ? 12 : s.hour % 12;
  return `${DAY_NAMES[s.day]} at ${h12} ${s.hour < 12 ? 'am' : 'pm'}`;
}

/** True when `now` falls in the subscriber's chosen weekday and hour, in their own time zone. */
export function isScheduledNow(s: Schedule, now: Date): boolean {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: s.timezone, weekday: 'long', hour: 'numeric', hourCycle: 'h23' }).formatToParts(now);
  const day = DAY_NAMES.indexOf(parts.find((p) => p.type === 'weekday')?.value ?? '');
  const hour = Number(parts.find((p) => p.type === 'hour')?.value);
  return day === s.day && hour === s.hour;
}
