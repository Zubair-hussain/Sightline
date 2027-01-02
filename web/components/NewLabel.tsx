'use client';
import { useEffect, useState } from 'react';
import { featureFor, isNew, keepForTabOnly, parseSeen, SEEN_KEY } from '@/lib/new-labels';

const CHANGED = 'sl:new-seen';
/** For browsers that block storage: remembered until the page is left. */
let memory: string[] = [];

function store(): Storage | null {
  try {
    return keepForTabOnly(Intl.DateTimeFormat().resolvedOptions().timeZone) ? sessionStorage : localStorage;
  } catch { return null; }
}

function readSeen(): string[] {
  try { return [...new Set([...memory, ...parseSeen(store()?.getItem(SEEN_KEY) ?? null)])]; } catch { return memory; }
}

function markSeen(address: string) {
  const feature = featureFor(address, location.origin);
  const seen = readSeen();
  if (!feature || seen.includes(feature.id)) return;
  memory = [...seen, feature.id];
  try { store()?.setItem(SEEN_KEY, JSON.stringify(memory)); } catch { /* private browsing */ }
  window.dispatchEvent(new Event(CHANGED));
}

/** Notes the labelled feature this page is, and any labelled link the visitor opens from it. Used once per page. */
export function useMarkSeen() {
  useEffect(() => {
    markSeen(location.href);
    const onOpen = (e: MouseEvent) => {
      if (e.button > 1) return; // a right click opens a menu, not the feature
      const link = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (link) markSeen((link as HTMLAnchorElement).href);
    };
    document.addEventListener('click', onOpen);
    document.addEventListener('auxclick', onOpen);
    return () => { document.removeEventListener('click', onOpen); document.removeEventListener('auxclick', onOpen); };
  }, []);
}

/** The "New" label for one link. Appears after the page has checked, so an opened feature never flashes it. */
export function NewLabel({ href, className }: { href: string; className: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const update = () => {
      const feature = featureFor(href, location.origin);
      setShow(!!feature && isNew(feature, readSeen(), new Date()));
    };
    update();
    const events = [CHANGED, 'storage', 'pageshow'];
    events.forEach((name) => window.addEventListener(name, update));
    return () => events.forEach((name) => window.removeEventListener(name, update));
  }, [href]);
  return show ? <span className={className}>New</span> : null;
}
