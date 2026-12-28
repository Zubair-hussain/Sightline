'use client';
import { useEffect, useState } from 'react';
import { IntroCards } from './IntroCards';
import { Working } from './Working';
import type { Doc, Serp } from '@/lib/types';
import type { SimResult } from '@/lib/simulate';
import type { Explanation } from '@/lib/explain';
import type { TraceStep } from '@/lib/trace';
import { FEEDBACK_URL } from '@/lib/site';

const STEPS = 4;
const VOLUMES = [
  { label: 'Light', sub: '100 searches for each phrase', n: 100, icon: 'pen' },
  { label: 'Normal', sub: '500 searches for each phrase', n: 500, icon: 'bag' },
  { label: 'Heavy', sub: '2,000 searches for each phrase', n: 2000, icon: 'ticket' },
] as const;
const PRESETS = ['seo audit', 'hello world blog', 'meta description length', 'core web vitals', 'broken links'];

const ICON: Record<string, string> = {
  pen: 'M4 20h4L19 9a2.800 2.800 0 00-4-4L4 16zM13.500 6.500l4 4',
  bag: 'M4 8h16v11H4zM9 8V6a2 2 0 012-2h2a2 2 0 012 2v2',
  ticket: 'M4 8a2 2 0 002-2h12a2 2 0 002 2v2a2 2 0 000 4v2a2 2 0 00-2 2H6a2 2 0 00-2-2v-2a2 2 0 000-4z',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  doc: 'M7 3h8l4 4v14H7zM15 3v4h4',
};
function Icon({ name }: { name: string }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICON[name]} /></svg>;
}
function Row({ icon, title, sub, onClick, active }: { icon: string; title: string; sub: string; onClick: () => void; active?: boolean }) {
  return (
    <button type="button" className={`row${active ? ' on' : ''}`} onClick={onClick}>
      <span className="ico"><Icon name={icon} /></span>
      <span className="txt"><strong>{title}</strong><small>{sub}</small></span>
      <span className="go"><Icon name="arrow" /></span>
    </button>
  );
}

interface Api { result: SimResult; explanations: Explanation[]; serps: Record<string, Serp[]>; trace: TraceStep[] }

export function Lab() {
  const [intro, setIntro] = useState<boolean | null>(null);
  const [step, setStep] = useState(0);
  const [own, setOwn] = useState<Doc[] | null>(null);
  const [draft, setDraft] = useState({ title: '', url: '', description: '', body: '' });
  const [queries, setQueries] = useState(PRESETS.slice(0, 3).join('\n'));
  const [volume, setVolume] = useState<number>(500);
  const [data, setData] = useState<Api | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [serpQuery, setSerpQuery] = useState('');

  useEffect(() => {
    try { setIntro(localStorage.getItem('sl.labIntro') !== '1'); } catch { setIntro(true); }
  }, []);
  const startLab = () => {
    try { localStorage.setItem('sl.labIntro', '1'); } catch { /* private browsing */ }
    setIntro(false);
  };

  const addPage = () => {
    if (!draft.title.trim()) return;
    setOwn([...(own ?? []), { id: `own-${(own?.length ?? 0) + 1}`, ...draft }]);
    setDraft({ title: '', url: '', description: '', body: '' });
  };

  const run = async (n = volume) => {
    setBusy(true); setError(''); setData(null);
    try {
      const list = queries.split('\n').map((q) => q.trim()).filter(Boolean);
      const res = await fetch('/api/simulate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pages: own ?? undefined, queries: list, searches: n }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Something went wrong.');
      setData(json); setSerpQuery(list[0] ?? '');
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.'); setBusy(false); }
  };

  if (intro === null) return null;
  if (intro) return <IntroCards onStart={startLab} />;

  if (busy) return <div className="card"><Working steps={data?.trace ?? null} onDone={() => { setStep(3); setBusy(false); }} /></div>;

  const ownUrls = (own ?? []).map((d) => d.url.trim()).filter((u) => /^https?:\/\//.test(u));
  return (
    <div className={`card${step === 3 ? ' wide' : ''}`}>
      <div className="steps" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS} aria-valuenow={step + 1}>
        {Array.from({ length: STEPS }, (_, i) => <i key={i} className={i <= step ? 'on' : ''} />)}
      </div>
      <div className="mark" aria-hidden="true"><span /><span /><span /></div>

      {step === 0 && (<>
        <h1>Choose your pages</h1>
        <p className="sub">Which pages should the beta search index know about?</p>
        <Row icon="doc" title="Sample blog" sub="10 pages, including a Hello World post" onClick={() => { setOwn(null); setStep(1); }} />
        <Row icon="pen" title="My own pages" sub={own?.length ? `${own.length} added: add more below` : 'Paste a title, link and text'} onClick={() => setOwn(own ?? [])} active={own !== null} />
        {own !== null && (
          <div className="form">
            <input aria-label="Page title" placeholder="Title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            <input aria-label="Page link" placeholder="https://yoursite.com/page" value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} />
            <input aria-label="Meta description" placeholder="Meta description (optional)" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
            <textarea aria-label="Page text" placeholder="Page text" rows={4} value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
            <div className="actions"><button type="button" className="pill" onClick={addPage}>Add page</button>
              <button type="button" className="pill primary" disabled={!own.length} onClick={() => setStep(1)}>Continue</button></div>
          </div>
        )}
        <p className="fine">A simulation only. It never contacts Google, Google Analytics or Search Console.<br />Want the real thing? <a href="/google-indexing">Ask Google to index your pages</a>. Something wrong? <a href={FEEDBACK_URL}>Give feedback</a>.</p>
      </>)}

      {step === 1 && (<>
        <h1>What do people search?</h1>
        <p className="sub">One search phrase per line. Up to 20.</p>
        <textarea className="big" aria-label="Search phrases" rows={6} value={queries} onChange={(e) => setQueries(e.target.value)} />
        <div className="chips">{PRESETS.map((p) => <button key={p} type="button" onClick={() => setQueries((q) => (q.split('\n').includes(p) ? q : `${q.trim()}\n${p}`.trim()))}>+ {p}</button>)}</div>
        <div className="actions"><button type="button" className="pill primary" disabled={!queries.trim()} onClick={() => setStep(2)}>Continue</button></div>
      </>)}

      {step === 2 && (<>
        <h1>How many searches?</h1>
        <p className="sub">Simulated people search each phrase this many times.</p>
        {VOLUMES.map((v) => <Row key={v.label} icon={v.icon} title={v.label} sub={v.sub} active={volume === v.n} onClick={() => { setVolume(v.n); void run(v.n); }} />)}
      </>)}

      {step === 3 && data && (<>
        <h1>Results</h1>
        <p className="sub">{data.result.searches.toLocaleString()} simulated searches. Estimates, not real traffic.</p>
        <div className="scroll"><table>
          <thead><tr><th>Page</th><th>Impressions</th><th>Clicks</th><th>CTR</th><th>Avg position</th></tr></thead>
          <tbody>{data.result.pages.map((p) => (<tr key={p.id}><td>{p.title}</td><td>{p.impressions.toLocaleString()}</td><td>{p.clicks.toLocaleString()}</td><td>{(p.ctr * 100).toFixed(1)}%</td><td>{p.avgPosition ? p.avgPosition.toFixed(1) : '–'}</td></tr>))}</tbody>
        </table></div>
        <h2>Why</h2>
        <ul className="why">{data.explanations.map((e) => (<li key={e.id} className={e.verdict}><strong>{e.title}</strong><ul>{e.messages.map((m, i) => <li key={i}>{m}</li>)}</ul></li>))}</ul>
        <h2>The results page</h2>
        <select aria-label="Search phrase" value={serpQuery} onChange={(e) => setSerpQuery(e.target.value)}>{Object.keys(data.serps).map((q) => <option key={q}>{q}</option>)}</select>
        <ol className="serp">{(data.serps[serpQuery] ?? []).map((s) => (<li key={s.doc.id}><small>{s.displayUrl}</small><a href={s.doc.url} onClick={(e) => e.preventDefault()}>{s.title}</a><p>{s.snippet}</p></li>))}
          {!(data.serps[serpQuery] ?? []).length && <li><p>No page matches these words, so nothing is shown.</p></li>}</ol>
        {ownUrls.length > 0 && <p className="next"><strong>Are these pages live?</strong> Ask Google to look at them. <a href={`/google-indexing#urls=${encodeURIComponent(ownUrls.join('\n'))}`}>Request Google indexing</a></p>}
        <p className="fine"><button type="button" className="linkish" onClick={() => setIntro(true)}>How it works</button> · Terms explained in the <a href="/glossary">glossary</a> · <a href={FEEDBACK_URL}>Give feedback</a></p>
      </>)}

      {error && <p className="err" role="alert">{error}</p>}
      <div className="foot">
        <button type="button" className="pill" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>Back</button>
        {step < 2 ? <button type="button" className="pill" onClick={() => void run()}>Skip</button> : step === 3 ? <button type="button" className="pill" onClick={() => { setData(null); setStep(0); }}>Start over</button> : <span />}
      </div>
    </div>
  );
}
