'use client';
import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window { turnstile?: { render(el: HTMLElement, opts: Record<string, unknown>): string; reset(id?: string): void } }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? '';
const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

const NOTICE: Record<string, { ok: boolean; text: string }> = {
  confirmed: { ok: true, text: 'Your email is confirmed. The first report arrives within a week.' },
  invalid: { ok: false, text: 'That confirmation link is invalid or has expired. Sign up again to get a new one.' },
};

export function WeeklySignup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [site, setSite] = useState('');
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string>('');

  useEffect(() => { setNotice(NOTICE[new URLSearchParams(window.location.search).get('status') ?? ''] ?? null); }, []);

  useEffect(() => {
    if (!SITE_KEY) return;
    const mount = () => {
      if (!box.current || !window.turnstile || widget.current) return;
      widget.current = window.turnstile.render(box.current, {
        sitekey: SITE_KEY, theme: 'light',
        callback: (t: string) => setToken(t), 'expired-callback': () => setToken(''), 'error-callback': () => setToken(''),
      });
    };
    if (window.turnstile) { mount(); return; }
    const s = document.createElement('script');
    s.src = SCRIPT; s.async = true; s.onload = mount;
    document.head.appendChild(s);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!token) { setError('Please complete the check below first.'); return; }
    setBusy(true); setError(''); setSent('');
    try {
      const r = await fetch('/api/weekly/subscribe', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name, email, site, turnstileToken: token }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || `Request failed (${r.status})`);
      setSent(j.message || 'Check your inbox. We sent a link to confirm your email.');
    } catch (err) {
      setError((err as Error).message);
      // A Turnstile token works once, so ask for a fresh one after any attempt.
      setToken(''); if (widget.current) window.turnstile?.reset(widget.current);
    } finally { setBusy(false); }
  }

  if (!SITE_KEY) return <p className="wk-error" role="status">Weekly reports are not switched on yet. Check back soon.</p>;

  return (
    <div className="wk">
      {notice && <p className={notice.ok ? 'wk-ok' : 'wk-error'} role="status">{notice.text}</p>}
      {sent ? <p className="wk-ok" role="status">{sent}</p> : (
        <form className="wk-form" onSubmit={submit} noValidate>
          <label htmlFor="wk-name">Your name</label>
          <input id="wk-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} required />
          <label htmlFor="wk-email">Email</label>
          <input id="wk-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={254} required />
          <label htmlFor="wk-site">Website to audit each week</label>
          <input id="wk-site" value={site} onChange={(e) => setSite(e.target.value)} placeholder="example.com" inputMode="url" autoComplete="url" maxLength={200} required />
          <div ref={box} className="wk-check" />
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Sending…' : 'Send me the weekly report'}</button>
          {error && <p className="wk-error" role="alert">{error}</p>}
          <p className="wk-hint">We email a link to confirm your address before anything is sent. Every report has an unsubscribe link.</p>
        </form>
      )}
    </div>
  );
}
