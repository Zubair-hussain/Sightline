'use client';
import { useEffect, useState } from 'react';
import type { CardRequest } from '@og/card';
import { OgMaker } from './OgMaker';

interface Check { id: string; title: string; status: 'pass' | 'warn' | 'fail' | 'info'; detail?: string; fix?: string; items?: string[] }
interface Result {
  url: string; title: string; description: string; image: string; imageAlt: string; siteName: string; domain: string; card: string; favicon: string;
  tags: { name: string; value: string }[]; checks: Check[]; score: number; snippet: string;
  stack?: { platform: { name: string; kind: string; evidence: string[] }; theme?: { name: string; slug: string; version?: string }; builtWith: string[] };
}

const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const tone = (n: number) => (n >= 90 ? 'good' : n >= 60 ? 'warn' : 'bad');

/** The image box shared by every preview; shows a clear placeholder when there is no image or it fails to load. */
function Img({ src, alt, className }: { src: string; alt: string; className: string }) {
  const [broken, setBroken] = useState(false);
  if (!src || broken) return <div className={`${className} og-noimg`}>No preview image</div>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={className} src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} />;
}

function Previews({ r }: { r: Result }) {
  const title = r.title || r.domain;
  return (
    <div className="og-previews">
      <figure className="og-pv">
        <figcaption>Facebook</figcaption>
        <div className="og-fb">
          <Img className="og-fb-img" src={r.image} alt={r.imageAlt} />
          <div className="og-fb-text">
            <span className="og-fb-domain">{r.domain.toUpperCase()}</span>
            <strong>{cut(title, 88)}</strong>
            <span className="og-fb-desc">{cut(r.description, 110)}</span>
          </div>
        </div>
      </figure>
      <figure className="og-pv">
        <figcaption>LinkedIn</figcaption>
        <div className="og-li">
          <Img className="og-li-img" src={r.image} alt={r.imageAlt} />
          <div className="og-li-text">
            <strong>{cut(title, 70)}</strong>
            <span>{r.domain}</span>
          </div>
        </div>
      </figure>
      <figure className="og-pv">
        <figcaption>X (Twitter)</figcaption>
        <div className={`og-x ${r.card === 'summary' ? 'small' : ''}`}>
          <Img className="og-x-img" src={r.image} alt={r.imageAlt} />
          <span className="og-x-label">{cut(title, 70)}</span>
        </div>
        <span className="og-x-from">From {r.domain}</span>
      </figure>
      <figure className="og-pv">
        <figcaption>WhatsApp, Slack and iMessage</figcaption>
        <div className="og-chat">
          <Img className="og-chat-img" src={r.image} alt={r.imageAlt} />
          <div className="og-chat-text">
            <strong>{cut(title, 70)}</strong>
            <span>{cut(r.description, 90)}</span>
            <em>{r.domain}</em>
          </div>
        </div>
      </figure>
    </div>
  );
}

/** The address that opens the picture maker straight away, e.g. /tools/og-checker#generate. */
const MAKE = '#generate';
/** True when sharing this page would show no picture, or a broken one. */
const needsPicture = (r: Result) => !r.image || r.checks.some((c) => c.status === 'fail' && c.id === 'seo.og-image-reach');

/** Checks a link, or makes the picture for it. The maker (and its 1 MB model) loads only after a click. */
export function OgTool() {
  const [making, setMaking] = useState(false);
  const [opened, setOpened] = useState(false);
  const [start, setStart] = useState<CardRequest>();
  useEffect(() => {
    const follow = () => { if (location.hash === MAKE) { setOpened(true); setMaking(true); } };
    follow();
    addEventListener('hashchange', follow);
    return () => removeEventListener('hashchange', follow);
  }, []);
  function show(make: boolean) {
    setMaking(make);
    if (make) setOpened(true);
    history.replaceState(history.state, '', make ? MAKE : location.pathname + location.search);
  }
  function makeFor(r: Result) {
    setStart({ title: cut(r.title || r.domain, 120), subtitle: cut(r.description, 110) || undefined, site: r.domain, size: 'og' });
    show(true);
    document.getElementById('generate')?.scrollIntoView();
  }
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [res, setRes] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim() || busy) return;
    setBusy(true); setError(''); setRes(null);
    try {
      const r = await fetch('/api/og', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url: url.trim() }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || `Request failed (${r.status})`);
      setRes(j as Result);
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }

  async function copy() {
    if (!res) return;
    try { await navigator.clipboard.writeText(res.snippet); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* clipboard blocked */ }
  }

  const problems = res?.checks.filter((c) => c.status !== 'pass') ?? [];
  const passed = res?.checks.filter((c) => c.status === 'pass') ?? [];

  return (
    <div className="og">
      <div className="og-pick" id="generate" role="group" aria-label="What do you want to do?">
        <button type="button" aria-pressed={!making} onClick={() => show(false)}>Check a link</button>
        <button type="button" aria-pressed={making} onClick={() => show(true)}>Generate an image</button>
      </div>
      {opened && <div hidden={!making}><OgMaker key={start ? `${start.site} ${start.title}` : ''} start={start} /></div>}
      <div hidden={making}>
      <form className="smt-form" onSubmit={run}>
        <label htmlFor="og-url" className="sr-only">Page address</label>
        <input id="og-url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Paste a page address, e.g. hello.com/blog/post" inputMode="url" autoComplete="url" spellCheck={false} />
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Checking…' : 'Check preview'}</button>
      </form>
      <p className="smt-hint">Free. Reads one public page and its preview image. Nothing is stored.</p>
      {error && <p className="smt-error" role="alert">{error}</p>}
      {res && (
        <div className="smt-result" aria-live="polite">
          <section className="smt-card og-summary">
            <div className={`og-score ${tone(res.score)}`}><strong>{res.score}</strong><span>Share score</span></div>
            <div>
              <h2>{problems.length ? `${problems.length} thing${problems.length === 1 ? '' : 's'} to fix` : 'Your link previews look right'}</h2>
              <p className="smt-sub">{res.url}</p>
            </div>
          </section>
          <section className="smt-card">
            <h2>How your link looks when shared</h2>
            <Previews r={res} />
          </section>
          <section className="smt-card og-make">
            <div>
              <h2>{needsPicture(res) ? 'This page needs a picture' : 'Want a different picture?'}</h2>
              <p className="smt-sub">Generate one from this page&rsquo;s title. It&rsquo;s free and has no watermark.</p>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => makeFor(res)}>Generate an image</button>
          </section>
          {res.stack && (
            <section className="smt-card og-stack">
              <h2>What this site is built with</h2>
              <p className="og-stack-main"><strong>{res.stack.platform.name}</strong>{res.stack.theme && <> · theme <strong>{res.stack.theme.name}</strong> <code>{res.stack.theme.slug}</code>{res.stack.theme.version && <> v{res.stack.theme.version}</>}</>}</p>
              {res.stack.builtWith.length > 0 && <p className="og-stack-tags">{res.stack.builtWith.map((b) => <span key={b}>{b}</span>)}</p>}
              <p className="smt-sub">Found from: {res.stack.platform.evidence.slice(0, 2).join('; ')}. Where to paste the tags depends on this: in WordPress use an SEO plugin or the theme's header; in a framework such as Next.js use its metadata settings.</p>
            </section>
          )}
          {problems.length > 0 && (
            <section className="smt-card">
              <h2>What to fix</h2>
              <ul className="og-checks">
                {problems.map((c) => (
                  <li key={c.id} className={c.status}>
                    <i aria-hidden="true" />
                    <div>
                      <strong>{c.title}</strong>
                      {c.detail && <p>{c.detail}</p>}
                      {c.items && c.items.length > 1 && <ul>{c.items.map((x) => <li key={x}>{x}</li>)}</ul>}
                      {c.fix && <p className="og-fix">{c.fix}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {passed.length > 0 && (
            <section className="smt-card">
              <h2>Already right</h2>
              <ul className="smt-behave">{passed.map((c) => <li key={c.id} className="pass"><i aria-hidden="true" />{c.title}</li>)}</ul>
            </section>
          )}
          <section className="smt-card">
            <div className="smt-head"><h2>Tags to paste into &lt;head&gt;</h2><button type="button" className="btn btn-primary btn-small" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button></div>
            <pre className="smt-code"><code>{res.snippet}</code></pre>
            <p className="smt-sub">Built from your page. Replace the image address with a 1200×630 PNG or JPEG if you do not have one yet.</p>
          </section>
          {res.tags.length > 0 && (
            <section className="smt-card">
              <h2>Tags found on the page</h2>
              <div className="og-table"><table><tbody>{res.tags.map((t, i) => <tr key={i}><th scope="row">{t.name}</th><td>{t.value}</td></tr>)}</tbody></table></div>
            </section>
          )}
        </div>
      )}
      </div>
    </div>
  );
}
