'use client';
import { useEffect, useState } from 'react';

interface Row { key: string; clicks: number; impressions: number; ctr: number; position: number }

/** Connect Google Search Console (read-only), pick a site and see its top queries. Nothing is stored on the server. */
export function GscPanel() {
  const [state, setState] = useState<'loading' | 'off' | 'out' | 'in'>('loading');
  const [sites, setSites] = useState<{ siteUrl: string }[]>([]);
  const [site, setSite] = useState('');
  const [rows, setRows] = useState<Row[]>([]);
  const [msg, setMsg] = useState('');
  const flag = typeof window === 'undefined' ? '' : new URLSearchParams(window.location.search).get('gsc');

  useEffect(() => {
    fetch('/api/intelligence/status').then((r) => r.json()).then((s: { integrations: { id: string; configured: boolean }[] }) => {
      if (!s.integrations.find((i) => i.id === 'searchConsole')?.configured) { setState('off'); return; }
      return fetch('/api/intelligence/gsc/sites').then((r) => r.json()).then((j: { connected: boolean; sites: { siteUrl: string }[]; error?: string }) => {
        if (j.error) setMsg(j.error);
        setSites(j.sites ?? []); setSite(j.sites?.[0]?.siteUrl ?? ''); setState(j.connected ? 'in' : 'out');
      });
    }).catch(() => setState('off'));
  }, []);

  const load = async () => {
    setMsg(''); setRows([]);
    const r = await fetch('/api/intelligence/gsc/performance', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ siteUrl: site, dimension: 'query', days: 28 }) });
    const j = await r.json();
    if (!r.ok) setMsg(j.error || 'Something went wrong.'); else setRows(j.rows);
  };
  const logout = async () => { await fetch('/api/intelligence/gsc/logout', { method: 'POST' }); setState('out'); setSites([]); setRows([]); };

  if (state === 'loading') return null;
  if (state === 'off') return <p className="caption muted">Google Search Console is not set up on this server yet.</p>;
  return (
    <div className="gsc">
      {flag === 'denied' && <p role="alert">You did not allow access, so nothing was connected.</p>}
      {flag === 'error' && <p role="alert">The sign-in could not be completed. Please try again.</p>}
      {msg && <p role="alert">{msg}</p>}
      {state === 'out' ? (
        <a className="btn btn-primary" href="/api/intelligence/gsc/login">Connect Google Search Console</a>
      ) : (
        <>
          <p className="caption muted">Read-only. Your Google sign-in lives in an encrypted cookie for under an hour; nothing is saved on our server.</p>
          {sites.length ? (
            <p>
              <select aria-label="Site" value={site} onChange={(e) => setSite(e.target.value)}>{sites.map((s) => <option key={s.siteUrl}>{s.siteUrl}</option>)}</select>{' '}
              <button type="button" className="btn btn-primary btn-small" onClick={() => void load()}>Top queries, last 28 days</button>{' '}
              <button type="button" className="btn btn-secondary btn-small" onClick={() => void logout()}>Disconnect</button>
            </p>
          ) : <p>No verified sites found for this Google account.</p>}
          {rows.length > 0 && (
            <div className="table-scroll"><table>
              <thead><tr><th>Query</th><th>Clicks</th><th>Impressions</th><th>CTR</th><th>Position</th></tr></thead>
              <tbody>{rows.map((r) => <tr key={r.key}><td>{r.key}</td><td>{r.clicks}</td><td>{r.impressions}</td><td>{(r.ctr * 100).toFixed(1)}%</td><td>{r.position.toFixed(1)}</td></tr>)}</tbody>
            </table></div>
          )}
        </>
      )}
    </div>
  );
}
