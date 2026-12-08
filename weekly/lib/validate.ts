/** Input checks for the signup form. Everything returns a clean value or a message for the visitor. */
export type Checked<T> = { ok: true; value: T } | { ok: false; error: string };

const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

export function checkEmail(raw: unknown): Checked<string> {
  if (typeof raw !== 'string') return { ok: false, error: 'Enter your email address.' };
  const email = raw.trim().toLowerCase();
  if (email.length > 254 || !EMAIL.test(email)) return { ok: false, error: 'That email address does not look right.' };
  return { ok: true, value: email };
}

export function checkName(raw: unknown): Checked<string> {
  if (typeof raw !== 'string') return { ok: false, error: 'Enter your name.' };
  // Collapse whitespace and drop control characters; the name goes into an email greeting.
  const name = raw.replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim();
  if (name.length < 1 || name.length > 80) return { ok: false, error: 'Enter your name (up to 80 characters).' };
  return { ok: true, value: name };
}

/** The site to audit each week: a public https address, reduced to its origin so every report covers the same page. */
export function checkSite(raw: unknown): Checked<string> {
  if (typeof raw !== 'string') return { ok: false, error: 'Enter the website to audit.' };
  let text = raw.trim();
  if (!text || text.length > 300) return { ok: false, error: 'Enter the website to audit, for example hello.com.' };
  if (!/^https?:\/\//i.test(text)) text = `https://${text}`;
  try {
    const u = new URL(text);
    if (!/^https?:$/.test(u.protocol) || u.username || u.password) throw new Error('bad');
    const host = u.hostname.toLowerCase();
    if (!host.includes('.') || /^[\d.]+$/.test(host) || host.includes(':')) throw new Error('bad');
    return { ok: true, value: `https://${host}` };
  } catch { return { ok: false, error: 'Enter a website address, for example hello.com.' }; }
}

export const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
