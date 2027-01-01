'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Card, CardRequest, Measure, SizeName } from '@og/card';
import { CopyCode } from './CopyCode';

type Engine = typeof import('@og/index') & typeof import('@og/browser');
interface Ready { og: Engine; measure: Measure }

const FIRST: CardRequest = { title: '48 hours in Lisbon', subtitle: 'What to see first, and where to eat', site: 'hello.com', size: 'og' };
const SIZES: [SizeName, string][] = [['og', 'Open Graph, 1200 x 630'], ['x', 'X, 1600 x 900'], ['linkedin', 'LinkedIn, 1200 x 627'], ['square', 'Square, 1080 x 1080'], ['portrait', 'Portrait, 1080 x 1350'], ['story', 'Story, 1080 x 1920'], ['pinterest', 'Pinterest, 1000 x 1500']];
const TOPICS = ['ai', 'business', 'cars', 'education', 'fashion', 'finance', 'food', 'gaming', 'health', 'home', 'music', 'nature', 'pets', 'photo', 'science', 'security', 'shopping', 'software', 'sport', 'travel'];
const topicName = (t: string) => (t === 'ai' ? 'AI' : t[0]!.toUpperCase() + t.slice(1));
const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** The title and description as one clean line each; the picture itself keeps what was typed. */
const line = (s: string | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();

/** The tags for the picture on screen. The address of the picture is the one thing we can't know. */
function tagsFor(req: CardRequest, card: Card | null): string {
  const [w, h] = card ? [card.width, card.height] : [1200, 630];
  return [
    `<meta property="og:title" content="${attr(line(req.title))}">`,
    ...(line(req.subtitle) ? [`<meta property="og:description" content="${attr(line(req.subtitle))}">`] : []),
    '<meta property="og:image" content="https://YOUR-SITE.com/og-image.jpg">',
    `<meta property="og:image:width" content="${w}">`,
    `<meta property="og:image:height" content="${h}">`,
    `<meta property="og:image:alt" content="${attr(card?.alt ?? line(req.title))}">`,
    '<meta name="twitter:card" content="summary_large_image">',
  ].join('\n');
}

function save(blob: Blob, name: string): void {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
}

/** JPEG is about ten times smaller than PNG here, and WhatsApp and Slack may skip pictures over about 600 KB. */
function saveJpeg(from: HTMLCanvasElement): void {
  const c = document.createElement('canvas'); c.width = from.width; c.height = from.height;
  const ctx = c.getContext('2d')!; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(from, 0, 0);
  c.toBlob((b) => { if (b) save(b, 'og-image.jpg'); }, 'image/jpeg', 0.92);
}

/** One small design to choose from. */
function Design({ ready, req, n, chosen, onPick }: { ready: Ready; req: CardRequest; n: number; chosen: boolean; onPick: (r: CardRequest) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (ref.current) void ready.og.drawCard(ref.current, ready.og.makeCard(req, ready.measure)); }, [ready, req]);
  return <button type="button" aria-pressed={chosen} aria-label={`Design ${n + 1}`} onClick={() => onPick(req)}><canvas ref={ref} width={1200} height={630} /></button>;
}

/** Turns a title into a share picture. The model and the drawing run in this browser; nothing typed here is sent anywhere. */
export function OgMaker({ start }: { start?: CardRequest }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const turn = useRef(0);
  const [ready, setReady] = useState<Ready | null>(null);
  const [failed, setFailed] = useState(false);
  const [req, setReq] = useState<CardRequest>(start ?? FIRST);
  const [past, setPast] = useState<CardRequest[]>([]);
  const [card, setCard] = useState<Card | null>(null);
  const [designs, setDesigns] = useState<CardRequest[]>([]);
  const [words, setWords] = useState('');
  const [note, setNote] = useState('');

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const [og, browser] = await Promise.all([import('@og/index'), import('@og/browser')]);
      await browser.fontsReady();
      setReady({ og: { ...og, ...browser }, measure: browser.browserMeasure() });
    } catch { setFailed(true); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  // Waits for a short pause in typing, then draws the picture and the four designs below it.
  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(async () => {
      const mine = ++turn.current;
      const next = ready.og.makeCard({ ...req, title: req.title || ' ' }, ready.measure);
      const sheet = document.createElement('canvas');
      await ready.og.drawCard(sheet, next);
      const c = canvas.current;
      if (mine !== turn.current || !c) return;
      c.width = sheet.width; c.height = sheet.height; c.getContext('2d')!.drawImage(sheet, 0, 0);
      setCard(next);
      const first = Math.floor((req.variant ?? 0) / 4) * 4;
      setDesigns([0, 1, 2, 3].map((i) => ({ ...req, title: req.title || ' ', variant: first + i, layout: undefined, style: undefined })));
    }, card ? 200 : 0);
    return () => clearTimeout(timer);
    // `card` only decides the first delay.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, req]);

  const type = (change: Partial<CardRequest>) => setReq((r) => ({ ...r, ...change }));
  const go = (to: CardRequest) => { setNote(''); setPast((p) => [...p, req].slice(-30)); setReq({ ...to, title: to.title.trim() }); };
  const undo = () => { const before = past.at(-1); if (before) { setNote(''); setPast(past.slice(0, -1)); setReq(before); } };

  function change(e: React.FormEvent) {
    e.preventDefault();
    if (!ready || !words.trim()) return;
    const r = ready.og.edit(req, words);
    if (!r.done.length) { setNote('That was not understood. Try: darker, bigger title, text in the middle, square, mountains, dark green, travel illustration.'); return; }
    go(r.request); setWords(''); setNote(`Changed: ${r.done.join(', ')}.`);
  }

  const reading = card?.reading;
  return (
    <div className="ogm">
      <div className="ogm-fields">
        <label>Title<input value={req.title} maxLength={200} dir="auto" onChange={(e) => type({ title: e.target.value })} /></label>
        <label>Description<input value={req.subtitle ?? ''} maxLength={260} dir="auto" onChange={(e) => type({ subtitle: e.target.value || undefined })} /></label>
        <label>Site name<input value={req.site ?? ''} maxLength={60} onChange={(e) => type({ site: e.target.value || undefined })} /></label>
        <label>What should it look like?<input value={req.prompt ?? ''} maxLength={400} placeholder="calm, dark green" onChange={(e) => type({ prompt: e.target.value || undefined })} /></label>
        <label>Topic
          <select value={req.topic ?? ''} onChange={(e) => type({ topic: e.target.value || undefined })}>
            <option value="">The model decides</option>
            {TOPICS.map((t) => <option key={t} value={t}>{topicName(t)}</option>)}
          </select>
        </label>
        <label>Size
          <select value={req.size} onChange={(e) => type({ size: e.target.value as SizeName })}>
            {SIZES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        {reading && (
          <p className="ogm-read">The model read <strong>{topicName(reading.topic)}</strong> ({Math.round(reading.topicSure * 100)}% sure){req.topic ? (req.topic === reading.topic ? '' : `, and you chose ${topicName(req.topic)}`) : reading.topicSure < 0.45 ? ', so it left the illustration out. Choose a topic to add one' : ''}.</p>
        )}
      </div>

      <section className="ogm-stage" aria-label="Your picture">
        {/* The same picture as an image, so there is something to see while the model loads. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {!card && !start && <img className="ogm-card" src="/assets/og-maker/travel-guide-og-image.webp" width={1200} height={630} alt="48 hours in Lisbon. What to see first, and where to eat (hello.com)" fetchPriority="high" />}
        <canvas ref={canvas} className="ogm-card" role="img" aria-label={card?.alt} hidden={!card && !start} width={1200} height={630} />
        <form className="ogm-change" onSubmit={change}>
          <input value={words} maxLength={300} aria-label="Change it in plain words" placeholder="darker, bigger title, mountains" onChange={(e) => setWords(e.target.value)} />
          <button type="submit" className="btn btn-primary" disabled={!ready}>Change</button>
        </form>
        <p className="ogm-note" role="status">{failed ? <>The picture maker did not load. <button type="button" className="ogm-again" onClick={() => void load()}>Try again</button></> : ready ? note : 'Loading the model, about 1 MB…'}</p>
        <div className="ogm-actions">
          <button type="button" className="btn btn-primary" disabled={!card} onClick={() => { if (canvas.current) saveJpeg(canvas.current); }}>Save JPEG</button>
          <button type="button" className="btn btn-secondary" disabled={!card} onClick={() => canvas.current?.toBlob((b) => { if (b) save(b, 'og-image.png'); }, 'image/png')}>Save PNG</button>
          <button type="button" className="btn btn-secondary" disabled={!card} onClick={() => { if (ready && card) save(new Blob([ready.og.toSvg(card)], { type: 'image/svg+xml' }), 'og-image.svg'); }}>Save SVG</button>
          <button type="button" className="btn btn-secondary" disabled={!card} onClick={() => go({ ...req, variant: (Math.floor((req.variant ?? 0) / 4) + 1) * 4, layout: undefined, style: undefined })}>Other designs</button>
          <button type="button" className="btn btn-secondary" disabled={!past.length} onClick={undo}>Undo</button>
        </div>
        <div className="ogm-designs">
          {ready && designs.map((d, i) => <Design key={i} ready={ready} req={d} n={d.variant!} chosen={(req.variant ?? 0) === d.variant && !req.layout && !req.style} onPick={go} />)}
        </div>
      </section>

      <section className="ogm-tags" aria-labelledby="ogm-tags">
        <h2 id="ogm-tags">Tags for this picture</h2>
        <p>Save the JPEG, upload it to your site, put its address in the <code>og:image</code> line, and paste these inside <code>&lt;head&gt;</code>.</p>
        <CopyCode code={tagsFor(req, card)} />
      </section>
    </div>
  );
}
