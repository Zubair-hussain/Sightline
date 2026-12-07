'use client';
import { useEffect, useState } from 'react';

const CARDS = [
  { n: '1', title: 'Add your pages', text: 'Use the sample blog or paste your own pages: a title, a link and some text. They become the beta search index.' },
  { n: '2', title: 'Pick the searches', text: 'Type the phrases people might search. Each phrase is ranked against your pages with BM25, a real ranking formula.' },
  { n: '3', title: 'Watch simulated searchers', text: 'Quick skimmers and careful readers look at the results page and click. You get impressions, clicks, CTR and average position.' },
  { n: '4', title: 'Learn why', text: 'Every page gets a plain reason: a cut-off title, a missing description, or words people never searched. It is a simulation and never contacts Google.' },
];

/** Carousel of how-it-works cards: the middle card faces you, its neighbours tilt away. */
export function IntroCards({ onStart }: { onStart: () => void }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = (d: number) => setI((x) => (x + d + CARDS.length) % CARDS.length);

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % CARDS.length), 4500);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <section className="intro" aria-roledescription="carousel" aria-label="How Search Lab works"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}>
      <h1>How Search Lab works</h1>
      <div className="deck" tabIndex={0} aria-live="polite">
        {CARDS.map((c, k) => {
          const d = ((k - i + CARDS.length + 2) % CARDS.length) - 2; // -2..1, wrapped around the active card
          const off = Math.abs(d) > 1;
          return (
            <article key={c.n} className={`ic${d === 0 ? ' on' : ''}`} aria-hidden={d !== 0}
              style={{ transform: `translateX(${d * 108}%) rotateY(${d * -38}deg) scale(${d === 0 ? 1 : 0.86})`, opacity: off ? 0 : d === 0 ? 1 : 0.5, zIndex: 3 - Math.abs(d), pointerEvents: d === 0 ? 'auto' : 'none' }}>
              <span className="num">{c.n}</span>
              <h2>{c.title}</h2>
              <p>{c.text}</p>
            </article>
          );
        })}
      </div>
      <div className="dots">
        <button type="button" aria-label="Previous card" onClick={() => go(-1)}>‹</button>
        {CARDS.map((c, k) => <i key={c.n} className={k === i ? 'on' : ''} />)}
        <button type="button" aria-label="Next card" onClick={() => go(1)}>›</button>
      </div>
      <div className="intro-actions">
        <button type="button" className="pill primary" onClick={onStart}>Start</button>
      </div>
    </section>
  );
}
