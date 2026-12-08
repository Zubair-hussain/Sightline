'use client';
import { useState } from 'react';

interface Platform { id: string; name: string; kind: string; evidence: string[] }
interface Behaviour { id: string; status: 'pass' | 'warn' | 'fail' | 'info'; text: string }
interface TreeNode { path: string; count: number; children: TreeNode[] }
interface Result {
  origin: string; platform: Platform; behaviours: Behaviour[];
  existing: { found: boolean; url?: string; count?: number }; discovered: number; tree: TreeNode[];
  sitemap: { xml: string; urls: string[]; skipped: { url: string; reason: string }[] };
  setup: { title: string; steps: string[]; code?: { lang: string; text: string } };
  prompt: string;
}

const KIND: Record<string, string> = { cms: 'Content management system', store: 'Online store', builder: 'Website builder', framework: 'Framework', static: 'Static site generator', unknown: 'Not recognised' };

/** Top sections and their sub-sections only; deeper levels and long lists are summarised so the tree stays readable. */
function Tree({ nodes, depth = 0 }: { nodes: TreeNode[]; depth?: number }) {
  const shown = nodes.slice(0, depth === 0 ? 40 : 8);
  return (
    <ul className={depth === 0 ? 'smt-tree root' : 'smt-tree'}>
      {shown.map((n) => (
        <li key={n.path}>
          <span className="smt-path">{n.path}</span><span className="smt-count">{n.count}</span>
          {depth < 2 && n.children.length > 0 && <Tree nodes={n.children} depth={depth + 1} />}
        </li>
      ))}
      {nodes.length > shown.length && <li className="smt-more">+{nodes.length - shown.length} more</li>}
    </ul>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="btn btn-secondary btn-small" onClick={async () => {
      try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1800); } catch { /* clipboard blocked */ }
    }}>{done ? 'Copied' : label}</button>
  );
}

export function SitemapTool() {
  const [domain, setDomain] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [res, setRes] = useState<Result | null>(null);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    if (!domain.trim() || busy) return;
    setBusy(true); setError(''); setRes(null);
    try {
      const r = await fetch('/api/sitemap', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url: domain.trim() }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || `Request failed (${r.status})`);
      setRes(j as Result);
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }

  function download() {
    if (!res) return;
    const url = URL.createObjectURL(new Blob([res.sitemap.xml], { type: 'application/xml' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'sitemap.xml';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="smt">
      <form className="smt-form" onSubmit={run}>
        <label htmlFor="smt-domain" className="sr-only">Website address</label>
        <input id="smt-domain" type="text" inputMode="url" autoComplete="off" spellCheck={false} placeholder="hello.com" value={domain} onChange={(e) => setDomain(e.target.value)} />
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Reading the site…' : 'Generate sitemap'}</button>
      </form>
      <p className="smt-hint">Free. Reads only public pages, up to 25 of them plus any sitemap you already have. Nothing is stored.</p>
      {error && <p className="smt-error" role="alert">{error}</p>}
      {res && (
        <div className="smt-result" aria-live="polite">
          <section className="smt-card">
            <p className="smt-label">Built with</p>
            <h2>{res.platform.name}</h2>
            <p className="smt-sub">{KIND[res.platform.kind]}{res.platform.evidence[0] ? ` · ${res.platform.evidence.join(', ')}` : ''}</p>
          </section>
          <section className="smt-card">
            <h2>How the site behaves</h2>
            <ul className="smt-behave">{res.behaviours.map((b) => <li key={b.id} className={b.status}><i aria-hidden="true" />{b.text}</li>)}</ul>
          </section>
          <section className="smt-card">
            <h2>URL structure <span className="smt-count">{res.discovered} pages</span></h2>
            <Tree nodes={res.tree[0]?.children ?? []} />
          </section>
          <section className="smt-card">
            <div className="smt-head"><h2>sitemap.xml</h2><span className="smt-actions"><button type="button" className="btn btn-primary btn-small" onClick={download}>Download</button><CopyButton text={res.sitemap.xml} label="Copy" /></span></div>
            <pre className="smt-code"><code>{res.sitemap.xml.split('\n').slice(0, 40).join('\n')}{res.sitemap.xml.split('\n').length > 40 ? '\n…' : ''}</code></pre>
            {res.sitemap.skipped.length > 0 && <p className="smt-sub">{res.sitemap.skipped.length} address(es) were left out: {[...new Set(res.sitemap.skipped.map((s) => s.reason))].join(', ')}.</p>}
          </section>
          <section className="smt-card">
            <h2>Set it up on {res.setup.title}</h2>
            <ol className="smt-steps">{res.setup.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
            {res.setup.code && <pre className="smt-code"><code>{res.setup.code.text}</code></pre>}
          </section>
          <section className="smt-card">
            <div className="smt-head"><h2>Prompt for your AI assistant</h2><CopyButton text={res.prompt} label="Copy prompt" /></div>
            <p className="smt-sub">Written from what the crawl found on this site. Paste it into ChatGPT, Claude or your code editor.</p>
            <pre className="smt-code wrap"><code>{res.prompt}</code></pre>
          </section>
        </div>
      )}
    </div>
  );
}
