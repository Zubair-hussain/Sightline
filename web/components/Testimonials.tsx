'use client';
import { useEffect, useRef, useState } from 'react';
import { DEMO_COMMENTS } from '@/lib/comments';
import { Avatar } from './Avatar';

const INTERVAL_MS = 5000;

/**
 * Three-card carousel: the middle card is in focus, its neighbours are dimmed.
 * It advances by itself every 5 seconds with a slide-in animation, pauses while the pointer or keyboard focus
 * is inside it, and stays still for visitors who prefer reduced motion. Arrow keys and buttons move it too.
 */
export function Testimonials() {
  const n = DEMO_COMMENTS.length;
  const [i, setI] = useState(1);
  const [dir, setDir] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);
  const [stopped, setStopped] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const at = (k: number) => DEMO_COMMENTS[(k + n) % n];
  const go = (d: 1 | -1) => { setDir(d); setI((x) => (x + d + n) % n); };

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setStill(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  // Restarting on every change of `i` means a manual click always gets a full five seconds before the next slide.
  useEffect(() => {
    if (paused || still || stopped) return;
    const timer = window.setTimeout(() => { setDir(1); setI((x) => (x + 1) % n); }, INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [i, paused, still, stopped, n]);

  const running = !paused && !still && !stopped;

  return (
    <div className="tm" ref={root} role="group" aria-roledescription="carousel" aria-label="Fictional community scenarios"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={(e) => { if (!root.current?.contains(e.relatedTarget as Node)) setPaused(false); }}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}>
      <div className="tm-row" aria-live={running ? 'off' : 'polite'}>
        {[-1, 0, 1].map((d) => {
          const c = at(i + d);
          return (
            <article key={`${i}-${c.id}`} className={`tm-card${d === 0 ? ' on' : ''} ${dir === 1 ? 'from-right' : 'from-left'}`} aria-hidden={d !== 0}>
              <h3 className="tm-title">&ldquo;{c.topic}&rdquo;</h3>
              <p className="tm-text">{c.text}</p>
              <div className="tm-who">
                <Avatar seed={c.id} />
                <div>
                  <strong>{c.name}</strong>
                  <span className={`tm-tone ${c.tone.toLowerCase()}`}>{c.tone === 'Critical' ? 'Critical view' : 'Positive view'}</span>
                </div>
              </div>
              <p className="tm-fiction">Fictional scenario, not a review</p>
            </article>
          );
        })}
      </div>
      <div className="tm-progress" aria-hidden="true">
        {running && <span key={i} className="tm-bar" style={{ animationDuration: `${INTERVAL_MS}ms` }} />}
      </div>
      <div className="tm-nav">
        <button type="button" aria-label="Previous comment" onClick={() => go(-1)}>&larr;</button>
        <span className="caption muted">{i + 1} / {n}</span>
        <button type="button" aria-label={stopped ? 'Resume automatic scrolling' : 'Pause automatic scrolling'} aria-pressed={stopped}
          onClick={() => setStopped((s) => !s)}>{stopped ? '\u25B6' : '\u275A\u275A'}</button>
        <button type="button" aria-label="Next comment" onClick={() => go(1)}>&rarr;</button>
      </div>
    </div>
  );
}
