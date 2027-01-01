import { IMAM_HEADER, signRequest } from './imam.ts';

const API_METHODS = new Map([
  ['/api/config', 'GET'], ['/api/audit', 'POST'],
  ['/api/report-html', 'POST'], ['/api/testcases', 'POST'], ['/api/sitemap', 'POST'], ['/api/og', 'POST'],
  // Ranking Intelligence: owner routes check their own bearer token on the replica.
  ['/api/intelligence/status', 'GET'], ['/api/intelligence/psi', 'POST'],
  ['/api/intelligence/bing', 'POST'], ['/api/intelligence/indexnow', 'POST'],
  ['/api/intelligence/readiness', 'POST'], ['/api/intelligence/serp', 'POST'],
  ['/api/intelligence/gsc/login', 'GET'], ['/api/intelligence/gsc/callback', 'GET'],
  ['/api/intelligence/gsc/sites', 'GET'], ['/api/intelligence/gsc/performance', 'POST'],
  ['/api/intelligence/gsc/inspect', 'POST'], ['/api/intelligence/gsc/logout', 'POST'],
  // Amazon listings: owner only. "listing" starts a paid lookup, "result" collects it.
  ['/api/amazon/listing', 'POST'], ['/api/amazon/result', 'POST'],
]);

/** Requests that make an outside call or a crawl spend the hourly allowance; everything else has a wider one. */
const COSTLY = new Set(['/api/audit', '/api/sitemap', '/api/og', '/api/amazon/listing']);

/** An audit streams at once, but these answer only when their work is done, so they may take longer to start. */
const ANSWER_MS = new Map([
  ['/api/sitemap', 60_000], ['/api/og', 30_000], ['/api/intelligence/psi', 60_000],
  ['/api/amazon/listing', 30_000], ['/api/amazon/result', 30_000],
]);

const BODY_LIMIT = new Map([
  ['/api/audit', 10_000], ['/api/sitemap', 10_000], ['/api/og', 10_000],
  ['/api/amazon/listing', 4_000], ['/api/amazon/result', 1_000], ['/api/intelligence/readiness', 2_000_000],
]);

const isIntelligence = (path) => path.startsWith('/api/intelligence/');
const isGoogleSignIn = (path) => path.startsWith('/api/intelligence/gsc/');

/** One home or phone gets a whole /64 of IPv6 addresses, so count the network, not each address in it. */
export function rateKey(ip) {
  if (!ip.includes(':') || ip.includes('.')) return ip;
  const [head, tail] = ip.toLowerCase().split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const groups = tail === undefined ? left : [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right];
  return `${groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, '')).join(':')}::/64`;
}

export function json(value, status = 200, extra = {}) {
  return Response.json(value, { status, headers: { 'cache-control': 'no-store', ...extra } });
}

function number(value, fallback, min = 1, max = 1_000_000) {
  const parsed = Number(value ?? fallback);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) throw new Error('Invalid router setting');
  return parsed;
}

export function parseBackends(raw = '[]') {
  const rows = JSON.parse(raw);
  if (!Array.isArray(rows) || rows.length > 12) throw new Error('BACKENDS must contain at most 12 replicas');
  const names = new Set();
  const backends = rows.map((row) => {
    const url = new URL(row.url);
    if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
      throw new Error('Backend URLs must be HTTPS origins');
    }
    if (typeof row.name !== 'string' || !/^[a-z0-9-]{1,40}$/.test(row.name) || names.has(row.name)) {
      throw new Error('Backend names must be unique, short slugs');
    }
    names.add(row.name);
    if (row.standby !== undefined && typeof row.standby !== 'boolean') throw new Error('Backend standby must be true or false');
    return {
      name: row.name, url: url.origin, standby: row.standby === true,
      weight: number(row.weight, 1, 1, 100),
      maxInFlight: number(row.maxInFlight, 3, 1, 1000),
      inFlight: 0, lastUsed: 0, healthy: false, signed: false, checkedAt: 0, retryAt: 0, probing: null,
    };
  });
  if (backends.length && backends.every((b) => b.standby)) throw new Error('At least one backend must not be a standby');
  return backends;
}

export async function boundedBody(request, limit) {
  const length = Number(request.headers.get('content-length') || 0);
  if (length > limit) throw new Error('Request too large');
  if (!request.body) return new Uint8Array();
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) { await reader.cancel(); throw new Error('Request too large'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const body = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.byteLength; }
  return body;
}

/** Single coordinator: capacity, health and hourly limits span every edge location. */
export class AuditRouter {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.backends = parseBackends(env.BACKENDS);
    this.primary = this.backends.filter((b) => !b.standby);
    this.standby = this.backends.filter((b) => b.standby);
    this.sequence = 0;
    this.rate = number(env.RATE_PER_HOUR, 20, 1, 10_000);
    this.lightRate = number(env.LIGHT_RATE_PER_HOUR, 300, 1, 100_000);
    this.headerTimeout = number(env.HEADER_TIMEOUT_MS, 8000, 100, 60_000);
    this.healthTimeout = number(env.HEALTH_TIMEOUT_MS, 3000, 100, 15_000);
    // A standby may have to start first (AWS Lambda takes a few seconds), so it gets longer to answer.
    this.standbyTimeout = number(env.STANDBY_HEALTH_TIMEOUT_MS, 10_000, 100, 15_000);
    this.healthTtl = number(env.HEALTH_TTL_MS, 30_000, 100, 300_000);
    this.cooldown = number(env.FAILURE_COOLDOWN_MS, 30_000, 100, 300_000);
  }

  async timedFetch(url, init, timeout) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    const signal = init.signal ? AbortSignal.any([init.signal, controller.signal]) : controller.signal;
    try { return await fetch(url, { ...init, signal, redirect: 'manual' }); }
    finally { clearTimeout(timer); }
  }

  /**
   * Checks the primary backends unless told otherwise. A probe wakes a sleeping host and keeps it
   * awake, which spends a free plan's monthly hours, so standbys are probed only when needed.
   */
  async probe(force = false, backends = this.primary) {
    await Promise.all(backends.map((backend) => {
      const now = Date.now();
      if (!backend.probing && !force && (now < backend.retryAt || now - backend.checkedAt < this.healthTtl)) return undefined;
      backend.probing ??= this.check(backend).finally(() => { backend.probing = null; });
      return backend.probing;
    }));
  }

  async check(backend) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), backend.standby ? this.standbyTimeout : this.healthTimeout);
      try {
        const response = await fetch(`${backend.url}/healthz`, { signal: controller.signal, redirect: 'manual', headers: { 'cache-control': 'no-cache' } });
        const health = response.ok ? await response.json() : null;
        backend.healthy = health?.status === 'ok' && health?.service === 'sightline-api';
        // Replicas update one by one. Until this one says it checks signatures, it still needs the plain key.
        backend.signed = health?.imam === 1;
        backend.retryAt = backend.healthy ? 0 : Date.now() + this.cooldown;
      } finally { clearTimeout(timer); }
    } catch { backend.healthy = false; backend.retryAt = Date.now() + this.cooldown; }
    backend.checkedAt = Date.now();
  }

  /** Persistent token bucket: a burst of `rate`, refilled over an hour. `bucket` keeps separate allowances apart. */
  async allow(ip, rate = this.rate, bucket = '') {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rateKey(ip)));
    const key = `rate:${bucket}${Array.from(new Uint8Array(hash), (x) => x.toString(16).padStart(2, '0')).join('')}`;
    const now = Date.now();
    const accepted = await this.state.storage.transaction(async (tx) => {
      const prior = await tx.get(key);
      const tokens = prior ? Math.min(rate, prior.tokens + (now - prior.at) * rate / 3_600_000) : rate;
      if (tokens < 1) return false;
      await tx.put(key, { tokens: tokens - 1, at: now });
      return true;
    });
    if (!(await this.state.storage.getAlarm())) await this.state.storage.setAlarm(now + 3_600_000);
    return accepted;
  }

  async alarm() {
    const entries = await this.state.storage.list({ prefix: 'rate:' });
    const expired = [];
    for (const [key, value] of entries) if (Date.now() - value.at > 3_600_000) expired.push(key);
    for (let i = 0; i < expired.length; i += 128) await this.state.storage.delete(expired.slice(i, i + 128));
    if (entries.size > expired.length) await this.state.storage.setAlarm(Date.now() + 3_600_000);
  }

  choose(excluded, backends = this.primary) {
    return backends.filter((b) => b.healthy && b.inFlight < b.maxInFlight && !excluded.has(b.name))
      .sort((a, b) => ((a.inFlight + 1) / a.weight - (b.inFlight + 1) / b.weight) || (a.lastUsed - b.lastUsed))[0];
  }

  async fetch(request) {
    const { pathname: path, search } = new URL(request.url);
    const intel = isIntelligence(path);
    if (path === '/__probe' || path === '/healthz') {
      await this.probe(path === '/__probe');
      // Standbys are left out: checking them here would wake them on every visit to this public URL.
      const available = this.primary.filter((b) => b.healthy).length;
      return json({ status: available === this.primary.length && available ? 'ok' : available ? 'degraded' : 'unavailable', available, configured: this.primary.length, commit: this.env.COMMIT }, available ? 200 : 503);
    }
    if (!API_METHODS.has(path)) return json({ error: 'Not found' }, 404);
    if (request.method !== API_METHODS.get(path)) return json({ error: 'Method not allowed' }, 405, { allow: API_METHODS.get(path) });
    if (!this.env.ORIGIN_SECRET || !this.backends.length) return json({ error: 'Audit backends are not configured' }, 503, { 'retry-after': '30' });
    if (request.headers.has('content-encoding')) return json({ error: 'Encoded request bodies are not supported' }, 415);
    let body;
    if (request.method === 'POST') {
      try { body = await boundedBody(request, BODY_LIMIT.get(path) ?? (intel ? 100_000 : 4_000_000)); }
      catch { return json({ error: 'Request too large' }, 413); }
      // The replicas always receive JSON from here, so a form on another website has to be refused at this point.
      if (body.byteLength && !/^application\/json\b/i.test(request.headers.get('content-type') || '')) return json({ error: 'Send application/json' }, 415);
    }
    await this.probe();
    if (!this.choose(new Set())) await this.probe(false, this.standby);
    if (!this.choose(new Set()) && !this.choose(new Set(), this.standby)) return json({ error: 'All audit servers are busy or unavailable. Please retry shortly.' }, 503, { 'retry-after': '10' });
    const ip = request.headers.get('cf-connecting-ip') || 'unknown';
    // Intelligence POSTs spend third-party API quota, so they share the hourly bucket.
    const costly = COSTLY.has(path) || (intel && request.method === 'POST');
    if (costly ? !(await this.allow(ip)) : !(await this.allow(ip, this.lightRate, 'light:'))) {
      const rate = costly ? this.rate : this.lightRate;
      return json({ error: `Rate limit: ${rate} ${costly ? 'audits' : 'requests'} per hour.` }, 429, { 'retry-after': String(Math.ceil(3600 / rate)) });
    }

    const attempted = new Set();
    for (;;) {
      let backend = this.choose(attempted);
      if (!backend) {
        await this.probe(false, this.standby);
        // Nothing may be awaited between choosing a backend and reserving its slot below.
        backend = this.choose(attempted) ?? this.choose(attempted, this.standby);
      }
      if (!backend) return json({ error: 'All audit servers are busy or unavailable. Please retry shortly.' }, 503, { 'retry-after': '10' });
      attempted.add(backend.name);
      backend.inFlight++;
      backend.lastUsed = ++this.sequence;
      let released = false;
      const release = () => { if (!released) { released = true; backend.inFlight--; } };
      const headers = new Headers({
        'content-type': 'application/json',
        'x-sightline-client-ip': ip,
      });
      if (!backend.signed) headers.set('x-sightline-origin-key', this.env.ORIGIN_SECRET);
      if ((intel || path.startsWith('/api/amazon/')) && request.headers.has('authorization')) headers.set('authorization', request.headers.get('authorization'));
      if (isGoogleSignIn(path) && request.headers.has('cookie')) headers.set('cookie', request.headers.get('cookie'));
      try {
        headers.set(IMAM_HEADER, await signRequest(this.env.ORIGIN_SECRET, { method: request.method, path, ip, body }));
        const upstream = await this.timedFetch(`${backend.url}${path}${intel ? search : ''}`, { method: request.method, headers, body, signal: request.signal }, Math.max(this.headerTimeout, ANSWER_MS.get(path) ?? (intel ? 25_000 : 0)));
        const safeRetry = upstream.status === 503 && upstream.headers.get('x-sightline-retryable') === '1';
        if (safeRetry || (request.method === 'GET' && [502, 503, 504].includes(upstream.status))) {
          await upstream.body?.cancel();
          release();
          if (!safeRetry) { backend.healthy = false; backend.retryAt = Date.now() + this.cooldown; }
          continue;
        }
        const outputHeaders = new Headers({ 'cache-control': 'no-store', 'x-accel-buffering': 'no' });
        for (const key of ['content-type', 'content-disposition', 'content-security-policy', 'retry-after']) {
          if (upstream.headers.has(key)) outputHeaders.set(key, upstream.headers.get(key));
        }
        if (isGoogleSignIn(path)) {
          // Google sign-in redirects and its session cookies must reach the browser.
          if (upstream.headers.has('location')) outputHeaders.set('location', upstream.headers.get('location'));
          for (const cookie of upstream.headers.getSetCookie()) outputHeaders.append('set-cookie', cookie);
        }
        if (!upstream.body) { release(); return new Response(null, { status: upstream.status, headers: outputHeaders }); }
        const reader = upstream.body.getReader();
        // A live stream holds its capacity reservation until completion or cancellation.
        const stream = new ReadableStream({
          async pull(controller) {
            try {
              const result = await reader.read();
              if (result.done) { release(); controller.close(); }
              else controller.enqueue(result.value);
            } catch (error) { release(); controller.error(error); }
          },
          async cancel(reason) { try { await reader.cancel(reason); } finally { release(); } },
        });
        return new Response(stream, { status: upstream.status, headers: outputHeaders });
      } catch {
        release();
        backend.healthy = false;
        backend.retryAt = Date.now() + this.cooldown;
        // An audit may already have started. Never replay it after ambiguous transport failure.
        if (request.method !== 'GET' || request.signal.aborted) return json({ error: 'The audit server connection failed. Please try again.' }, 503, { 'retry-after': '10' });
      }
    }
  }
}
