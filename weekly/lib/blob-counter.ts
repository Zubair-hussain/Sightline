import { getStore } from '@netlify/blobs';
import type { Counter } from './picture.js';

/** Counters in Netlify Blobs. A write only succeeds when nobody else changed the number in between; otherwise it reads again. */
export function blobCounter(name = 'og-pictures'): Counter {
  /** Opened only when something is counted: outside Netlify there is no storage, and a refused request needs none. */
  const open = () => getStore({ name, consistency: 'strong' });
  const change = async (key: string, step: (n: number) => number | null): Promise<number | null> => {
    const store = open();
    for (let i = 0; i < 8; i++) {
      const now = await store.getWithMetadata(key, { type: 'text' });
      const next = step(Number(now?.data) || 0);
      if (next === null) return null;
      const { modified } = await store.set(key, String(next), now?.etag ? { onlyIfMatch: now.etag } : { onlyIfNew: true });
      if (modified) return next;
      await new Promise((r) => setTimeout(r, 40 + Math.random() * 120));
    }
    return null; // too many people at the same moment: refuse rather than risk going over the limit
  };
  return {
    add: (key, limit) => change(key, (n) => (n >= limit ? null : n + 1)),
    undo: async (key) => { await change(key, (n) => Math.max(0, n - 1)); },
    read: async (key) => Number(await open().get(key, { type: 'text' })) || 0,
  };
}
