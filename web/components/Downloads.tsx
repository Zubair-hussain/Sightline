'use client';
import { useEffect, useRef, useState } from 'react';
import { useOS } from './useOS';

const CARDS = [
  { os: 'windows', title: 'Windows', sub: 'Windows 10 and 11', href: '/download/windows', cta: 'Download .exe', note: 'Also runs on Windows on ARM.' },
  { os: 'mac', title: 'macOS', sub: 'macOS 11 Big Sur or later · Apple Silicon (M1–M4) and Intel', href: '/download/mac', cta: 'Download .dmg', note: 'Drag Sightline to Applications and open it. If macOS stops it the first time: System Settings → Privacy & Security → Open Anyway.' },
  { os: 'linux', title: 'Linux', sub: 'Ubuntu, Debian, Fedora and most distributions', href: '/download/linux', cta: 'Download AppImage', note: null },
] as const;

function OsIcon({ os }: { os: string }) {
  return (
    <span className="dl-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor">
        {os === 'windows' && <path d="M3 5.5 10.5 4.4v7H3zM11.5 4.3 21 3v8.4h-9.5zM3 12.6h7.5v7L3 18.5zM11.5 12.6H21V21l-9.5-1.400z" />}
        {os === 'mac' && <path d="M16.400 12.700c0-2.300 1.900-3.400 2-3.500-1.100-1.600-2.800-1.800-3.400-1.800-1.400-.1-2.800.9-3.500.9-.7 0-1.800-.8-3-.8-1.500 0-3 .9-3.800 2.300-1.600 2.800-.4 7 1.200 9.300.8 1.100 1.700 2.400 2.900 2.300 1.200 0 1.600-.7 3-.7s1.800.7 3 .7c1.200 0 2-1.100 2.800-2.200.9-1.300 1.200-2.500 1.200-2.600 0 0-2.400-.9-2.400-3.600zM14.200 5.800c.6-.8 1.100-1.800.9-2.800-.9 0-2 .6-2.600 1.400-.6.700-1.100 1.700-.9 2.700 1 .1 2-.5 2.600-1.300z" />}
        {os === 'linux' && <path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm2.500 4.200-.9.900 2.900 2.900-2.900 2.900.9.900 3.800-3.800zM12 15v1.500h5.500V15z" />}
      </svg>
    </span>
  );
}

const ACCEPTED_KEY = 'sl.termsAccepted';

/**
 * Download buttons. Before the first download the visitor sees the key terms and must accept them
 * (remembered per terms version). When no installer is published yet, the buttons explain that
 * instead of leading to a missing file.
 */
export function Downloads({ termsVersion }: { termsVersion: string }) {
  const os = useOS();
  const [ready, setReady] = useState<boolean | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    fetch('/api/config').then((r) => r.json())
      .then((cfg: { available: Record<string, boolean> }) => setReady(Object.values(cfg.available ?? {}).some(Boolean)))
      .catch(() => setReady(null));
  }, []);

  useEffect(() => {
    if (pending) dialog.current?.showModal(); else dialog.current?.close();
  }, [pending]);

  const accepted = () => { try { return localStorage.getItem(ACCEPTED_KEY) === termsVersion; } catch { return false; } };
  const onDownload = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const href = e.currentTarget.getAttribute('href')!;
    if (ready !== false && accepted()) return;
    e.preventDefault();
    setAgreed(false);
    setPending(href);
  };
  const confirm = () => {
    try { localStorage.setItem(ACCEPTED_KEY, termsVersion); } catch { /* private browsing */ }
    const href = pending!;
    setPending(null);
    window.location.href = href;
  };

  return (
    <>
      <div className="grid cols-3 downloads">
        {CARDS.map((c) => (
          <div key={c.os} className={`card dl${c.os === os ? ' recommended' : ''}`}>
            <OsIcon os={c.os} />
            <h3 className="tagline">{c.title}</h3>
            <p className="caption muted">{c.sub}</p>
            <a className="btn btn-primary" href={c.href} onClick={onDownload}>{c.cta}</a>
            {c.note ? <span className="caption muted">{c.note}</span> : (
              <span className="caption"><a className="text-link" href="/download/linux-deb" onClick={onDownload}>.deb</a> · <a className="text-link" href="/download/linux-rpm" onClick={onDownload}>.rpm</a></span>
            )}
          </div>
        ))}
      </div>
      <p className="caption muted">By downloading you agree to the <a className="text-link" href="/terms">terms of use</a> and the <a className="text-link" href="/privacy">privacy policy</a> (<a className="text-link" href="/Sightline-Privacy-Policy.pdf">PDF</a>).</p>
      {ready === false && <p className="caption muted">Installers are being prepared. Use the <a className="text-link" href="/app">web app</a> in the meantime.</p>}

      <dialog ref={dialog} className="terms-gate" aria-labelledby="gate-title" onCancel={(e) => { e.preventDefault(); setPending(null); }}>
        {ready === false ? (
          <>
            <h2 id="gate-title" className="tagline">Installers are on their way</h2>
            <p>The Windows, macOS and Linux installers for this version are still being built. Please try again a little later, or use the free <a className="text-link" href="/app">web app</a> now.</p>
            <div className="gate-actions"><button type="button" className="btn btn-primary" onClick={() => setPending(null)}>OK</button></div>
          </>
        ) : (
          <>
            <h2 id="gate-title" className="tagline">Before you download</h2>
            <ul className="gate-points">
              <li><strong>Sightline is new software.</strong> It may not work correctly on every computer, and its results can be wrong. If you spot anything wrong, please <a className="text-link" href="https://github.com/Zubair-hussain/Sightline/issues">tell us</a>.</li>
              <li><strong>It does not access your other apps</strong>, their data, or your browser&apos;s logins and passwords. Its window is sandboxed and refuses camera, microphone and location access.</li>
              <li><strong>No warranty, no liability.</strong> Sightline is free and provided as is. We are not responsible for any loss or damage from downloading, installing or using it, on Windows, macOS or Linux.</li>
              <li><strong>Your privacy.</strong> The desktop app has no ads or analytics and keeps your audit history on your computer. Read the <a className="text-link" href="/Sightline-Privacy-Policy.pdf" target="_blank" rel="noopener">privacy policy (PDF)</a>.</li>
              <li><strong>Updates are your choice.</strong> The app tells you when a new version is out and what is new; it never installs anything by itself.</li>
            </ul>
            <label className="gate-check"><input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} /> I have read and agree to the <a className="text-link" href="/terms" target="_blank" rel="noopener">terms of use</a> and the <a className="text-link" href="/privacy" target="_blank" rel="noopener">privacy policy</a></label>
            <div className="gate-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setPending(null)}>Cancel</button>
              <button type="button" className="btn btn-primary" disabled={!agreed} onClick={confirm}>Accept and download</button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
