import { SignJWT, jwtVerify } from 'jose';

/**
 * Signed links for the emails. A token proves the link was made by this server and was not edited.
 * The audience keeps a confirm link from working as an unsubscribe link and the other way round.
 */
export type Purpose = 'confirm' | 'unsubscribe';
const ISSUER = 'sightline-weekly';
const key = (secret: string) => new TextEncoder().encode(secret);

export async function signToken(secret: string, purpose: Purpose, subscriberId: string, lifetime: string): Promise<string> {
  return new SignJWT({}).setProtectedHeader({ alg: 'HS256' }).setIssuer(ISSUER).setAudience(purpose)
    .setSubject(subscriberId).setIssuedAt().setExpirationTime(lifetime).sign(key(secret));
}

/** Returns the subscriber id, or null for anything wrong: bad signature, wrong purpose, expired, malformed. */
export async function verifyToken(secret: string, purpose: Purpose, token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, key(secret), { issuer: ISSUER, audience: purpose, algorithms: ['HS256'] });
    return typeof payload.sub === 'string' && /^[0-9a-f-]{36}$/i.test(payload.sub) ? payload.sub : null;
  } catch { return null; }
}
