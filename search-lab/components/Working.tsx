'use client';
import { useEffect, useRef, useState } from 'react';
import type { TraceStep } from '@/lib/trace';

const TOTAL_MS = 8000;
const STEP_MS = 1000;

/**
 * Plays back what the simulation did, one step at a time. The maths itself takes milliseconds, so the
 * steps are slowed down enough to read; the page says so and always offers a way to skip.
 */
export function Working({ steps, onDone }: { steps: TraceStep[] | null; onDone: () => void }) {
  const [elapsed, setElapsed] = useState(0);
  const done = useRef(onDone);
  done.current = onDone;
  const per = steps ? Math.min(STEP_MS, TOTAL_MS / steps.length) : STEP_MS;

  useEffect(() => {
    if (!steps) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { done.current(); return; }
    const start = performance.now();
    const t = setInterval(() => {
      const ms = performance.now() - start;
      setElapsed(ms);
      if (ms >= per * steps.length + 350) { clearInterval(t); done.current(); }
    }, 40);
    return () => clearInterval(t);
  }, [steps, per]);

  const at = steps ? Math.min(steps.length, Math.floor(elapsed / per)) : 0;
  const current = steps?.[at];
  // The label shows first, then its result types out.
  const typed = current ? Math.floor(Math.max(0, ((elapsed % per) / per - 0.3) / 0.45) * current.detail.length) : 0;
  return (
    <div className="working">
      <h1>Running your simulation</h1>
      <p className="sr-only" role="status">{current?.label ?? (steps ? 'Finished' : 'Sending your pages')}</p>
      <ol aria-hidden="true">
        {(steps ?? []).slice(0, at).map((s, i) => <li key={i} className="done"><strong>{s.label}</strong><small>{s.detail}</small></li>)}
        {at < (steps?.length ?? 1) && <li className="now"><strong>{current?.label ?? 'Sending your pages'}…</strong><small>{current?.detail.slice(0, typed)}<i /></small></li>}
      </ol>
      <p className="fine">These are the real steps and numbers from your run, slowed down so you can follow them.{' '}
        {steps && <button type="button" className="linkish" onClick={onDone}>Skip to results</button>}</p>
    </div>
  );
}
