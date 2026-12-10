'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { useOS } from './useOS';
import { OS_NAME } from './os';

export function HeroForm() {
  const [url, setUrl] = useState('');
  const os = useOS();
  // The arrow only comes alive when the audit service answers; if it is down it stays still.
  const [up, setUp] = useState(false);
  useEffect(() => {
    let live = true;
    const ping = () => fetch('/api/config', { cache: 'no-store' }).then((r) => { if (live) setUp(r.ok); }).catch(() => { if (live) setUp(false); });
    void ping();
    const t = setInterval(ping, 30000);
    return () => { live = false; clearInterval(t); };
  }, []);
  const ready = up && url.trim().length > 0;

  function submit(e: FormEvent) {
    e.preventDefault();
    const v = url.trim();
    // /app is a static bundle, so use a full navigation rather than client-side routing.
    window.location.href = v ? `/app?url=${encodeURIComponent(v)}` : '/app';
  }

  return (
    <>
      <form className="search" role="search" onSubmit={submit}>
        <label className="field">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            type="text" name="url" inputMode="url" autoComplete="url" spellCheck={false}
            placeholder="Enter a website, e.g. apple.com" aria-label="Website to audit"
            value={url} onChange={(e) => setUrl(e.target.value)}
          />
        </label>
        <button className={`btn btn-primary btn-hero${ready ? ' is-ready' : ''}`} type="submit" aria-label="Audit free"><span className="bh-text">Audit free</span><svg className="bh-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4z" /></svg></button>
      </form>
      <p className="hero-sub">
        No sign-up. Runs in your browser — or <a href="#download">download for {OS_NAME[os]}</a> for all 10 audits.
      </p>
    </>
  );
}
