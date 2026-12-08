import { createHmac } from 'node:crypto';

/** One-way hashes for rate limiting, keyed with the server secret so the table holds no addresses. */
export const hashValue = (secret: string, value: string): string =>
  createHmac('sha256', secret).update(value.trim().toLowerCase()).digest('hex').slice(0, 40);
