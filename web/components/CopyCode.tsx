'use client';
import { useState } from 'react';

/** Puts text on the clipboard, with a fallback for browsers or pages where the Clipboard API is blocked. */
async function writeClipboard(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* try the fallback */ }
  try {
    const area = document.createElement('textarea');
    area.value = text; area.setAttribute('readonly', ''); area.style.position = 'fixed'; area.style.opacity = '0';
    document.body.appendChild(area); area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch { return false; }
}

/** A code block with a copy button in its top-right corner. */
export function CopyCode({ code, label = 'command' }: { code: string; label?: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  async function copy() {
    setState((await writeClipboard(code)) ? 'copied' : 'failed');
    setTimeout(() => setState('idle'), 1800);
  }
  return (
    <div className="cc">
      <pre><code>{code}</code></pre>
      <button type="button" className={`cc-btn ${state}`} onClick={copy} aria-label={state === 'copied' ? 'Copied' : `Copy ${label}`} title={`Copy ${label}`}>
        {state === 'copied' ? (
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 012-2h9" /></svg>
        )}
        <span>{state === 'copied' ? 'Copied' : state === 'failed' ? 'Copy failed' : 'Copy'}</span>
      </button>
      <span className="sr-only" aria-live="polite">{state === 'copied' ? 'Copied to the clipboard' : ''}</span>
    </div>
  );
}
