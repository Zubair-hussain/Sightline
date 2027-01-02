'use client';
import { useEffect, useState } from 'react';
import { AD_FREE_KEY } from '@/lib/ad-free';

/**
 * The key in the sidebar: turns ads off (or back on) for this browser. The page reloads, so with ads off
 * the ad script is never requested, rather than loaded and hidden.
 */
export function AdKey() {
  const [off, setOff] = useState(false);
  const [gpc, setGpc] = useState(false);
  useEffect(() => {
    // Global Privacy Control: the layout never loads ads for these browsers.
    if ((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) { setGpc(true); setOff(true); return; }
    try { setOff(localStorage.getItem(AD_FREE_KEY) === '1'); } catch { /* storage blocked: ads stay on */ }
  }, []);
  function toggle() {
    try {
      if (off) localStorage.removeItem(AD_FREE_KEY); else localStorage.setItem(AD_FREE_KEY, '1');
    } catch { return; }
    location.reload();
  }
  const tip = gpc ? 'Ads are off: your browser asks sites not to share your data' : off ? 'Ads are off. Turn them back on' : 'Read without ads';
  return (
    <button type="button" className="sb-toggle sb-key" aria-label="Read without ads" aria-pressed={off} title={tip} disabled={gpc} onClick={toggle}>
      <svg className="si" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="7.5" cy="15.500" r="4.500" /><path d="M10.700 12.300L20 3M16 7l3 3M13.500 9.500l2 2" />
      </svg>
    </button>
  );
}
