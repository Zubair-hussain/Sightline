'use client';
import { useState } from 'react';
import { DEMO_COMMENTS } from '@/lib/comments';
import { Avatar } from './Avatar';

/** Three-card carousel: the middle card is in focus, its neighbours are dimmed. Arrow keys and buttons move it. */
export function Testimonials() {
  const n = DEMO_COMMENTS.length;
  const [i, setI] = useState(1);
  const at = (k: number) => DEMO_COMMENTS[(k + n) % n];
  const go = (d: number) => setI((x) => (x + d + n) % n);

  return (
    <div className="tm" role="group" aria-roledescription="carousel" aria-label="Fictional community scenarios"
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}>
      <div className="tm-row" aria-live="polite">
        {[-1, 0, 1].map((d) => {
          const c = at(i + d);
          return (
            <article key={c.id} className={`tm-card${d === 0 ? ' on' : ''}`} aria-hidden={d !== 0}>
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
      <div className="tm-nav">
        <button type="button" aria-label="Previous comment" onClick={() => go(-1)}>&larr;</button>
        <span className="caption muted">{i + 1} / {n}</span>
        <button type="button" aria-label="Next comment" onClick={() => go(1)}>&rarr;</button>
      </div>
    </div>
  );
}
