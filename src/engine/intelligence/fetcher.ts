export type Fetch = (url: string, init?: { method?: string; headers?: Record<string, string>; body?: string; signal?: AbortSignal }) => Promise<{ ok: boolean; status: number; json(): Promise<unknown>; text(): Promise<string> }>;

/** Fetch with a time limit; the engine passes the real fetch, tests pass a fake. */
export async function timedFetch(f: Fetch, url: string, init: Parameters<Fetch>[1] = {}, ms = 20_000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try { return await f(url, { ...init, signal: ctl.signal }); } finally { clearTimeout(t); }
}

export class IntegrationError extends Error {
  constructor(message: string, readonly status = 502) { super(message); }
}
