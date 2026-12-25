'use client';
import { useEffect, useState } from 'react';
import { DAILY_LIMIT, getToken, parseUrls, readKey, requestIndexing, SCOPES, submitSitemap, type Signer } from '@/lib/google';

type Mode = 'sitemap' | 'urls';
interface Line { label: string; detail?: string; state: 'now' | 'done' | 'failed' }

/** Sends real requests to Google from this browser, showing each one as it happens. */
export function IndexingTool() {
  const [mode, setMode] = useState<Mode>('sitemap');
  const [signer, setSigner] = useState<Signer | null>(null);
  const [sitemap, setSitemap] = useState('');
  const [text, setText] = useState('');
  const [eligible, setEligible] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);

  // Search Lab passes the visitor's own pages after the #, which browsers never send to a server.
  useEffect(() => {
    const passed = new URLSearchParams(window.location.hash.slice(1)).get('urls');
    if (!passed) return;
    setText(passed);
    try { setSitemap(`${new URL(passed.split('\n')[0]).origin}/sitemap.xml`); } catch { /* not an address: leave it empty */ }
  }, []);

  const { urls, bad } = parseUrls(mode === 'sitemap' ? sitemap : text);
  const problem = bad.length ? `Not a full address: ${bad[0]}` : mode === 'urls' && urls.length > DAILY_LIMIT ? `Google accepts ${DAILY_LIMIT} a day. You have ${urls.length}.` : '';
  const ready = !!signer && !!urls.length && !problem && (mode === 'sitemap' || eligible);

  const choose = async (file?: File) => {
    setSigner(null); setError('');
    if (!file) return;
    try { setSigner(await readKey(await file.text())); } catch (e) { setError((e as Error).message); }
  };

  const send = async () => {
    if (!signer) return;
    setBusy(true); setError(''); setLines([]);
    const step = async <T,>(label: string, work: () => Promise<T>, detail: (r: T) => string): Promise<T> => {
      const finish = (line: Line) => setLines((l) => [...l.slice(0, -1), line]);
      setLines((l) => [...l, { label, state: 'now' }]);
      try { const r = await work(); finish({ label, detail: detail(r), state: 'done' }); return r; }
      catch (e) {
        const detail = e instanceof TypeError ? 'Could not reach Google. Check your connection.' : (e as Error).message;
        finish({ label, detail, state: 'failed' }); throw e;
      }
    };
    try {
      const token = await step('Signing in to Google with your key', () => getToken(signer, SCOPES[mode === 'sitemap' ? 'sitemap' : 'indexing']), () => 'Google accepted the key');
      if (mode === 'sitemap') await step(`Submitting ${urls[0]}`, () => submitSitemap(token, urls[0]), (site) => `Google has your sitemap, filed under ${site}`);
      // One failed page does not stop the rest.
      else for (const url of urls) await step(`Asking Google to look at ${url}`, () => requestIndexing(token, url), () => 'Request received by Google').catch(() => undefined);
    } catch { /* shown in its line */ }
    setBusy(false);
  };

  const ok = lines.filter((l) => l.state === 'done').length;
  return (
    <div className="indexing">
      <div className="tabs" role="group" aria-label="What to send">
        <button type="button" aria-pressed={mode === 'sitemap'} disabled={busy} onClick={() => { setMode('sitemap'); setLines([]); }}>Sitemap <small>any website</small></button>
        <button type="button" aria-pressed={mode === 'urls'} disabled={busy} onClick={() => { setMode('urls'); setLines([]); }}>Single pages <small>jobs and livestreams</small></button>
      </div>

      <label className="field">1. Your Google service account key
        <input type="file" accept=".json,application/json" disabled={busy} onChange={(e) => void choose(e.target.files?.[0])} />
      </label>
      <p className="fine left">{signer ? <>Key ready: <strong>{signer.email}</strong></> : 'The key stays in this tab. It is not uploaded or saved, and it is gone when you close the page.'}</p>

      {mode === 'sitemap'
        ? <label className="field">2. Your sitemap address<input type="url" value={sitemap} disabled={busy} placeholder="https://yoursite.com/sitemap.xml" onChange={(e) => setSitemap(e.target.value.trim())} /></label>
        : (<>
          <label className="field">2. Your pages, one per line<textarea rows={5} value={text} disabled={busy} placeholder="https://yoursite.com/jobs/designer" onChange={(e) => setText(e.target.value)} /></label>
          <p className="warn">Google allows this only for pages with job posting or livestream markup. It checks for misuse and can switch off your access. For a portfolio, blog or shop, send the sitemap instead.</p>
          <label className="check"><input type="checkbox" checked={eligible} disabled={busy} onChange={(e) => setEligible(e.target.checked)} /> I understand Google&rsquo;s rule for these pages</label>
        </>)}

      {(error || problem) && <p className="err" role="alert">{error || problem}</p>}
      <div className="actions"><button type="button" className="pill primary" disabled={!ready || busy} onClick={() => void send()}>
        {busy ? 'Sending…' : mode === 'sitemap' ? 'Send sitemap to Google' : `Send ${urls.length || ''} ${urls.length === 1 ? 'page' : 'pages'} to Google`}</button></div>

      {lines.length > 0 && <div className="working">
        <ol className="all">{lines.map((l, i) => <li key={i} className={l.state}><strong>{l.label}{l.state === 'now' && '…'}</strong><small>{l.detail ?? <i />}</small></li>)}</ol>
        <p className="fine" role="status">{busy ? 'Waiting for Google.' : ok > 1 ? 'Done. Google decides if and when it visits and shows your pages. This does not guarantee either.' : 'Nothing was sent. Fix the problem above and try again.'}</p>
      </div>}
    </div>
  );
}
