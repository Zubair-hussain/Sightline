/** Settings come from the Netlify site's environment variables. Nothing secret is ever written in the repository. */
export interface Env {
  databaseUrl: string;
  jwtSecret: string;
  turnstileSecret: string;
  turnstileHostname: string;
  resendKey: string;
  from: string;
  replyTo: string;
  publicUrl: string;
  originSecret: string;
}

const need = (name: string): string => {
  const v = process.env[name]?.trim();
  if (!v) throw new Error(`${name} is not set`);
  return v;
};

export function readEnv(): Env {
  const jwtSecret = need('WEEKLY_JWT_SECRET');
  if (jwtSecret.length < 32) throw new Error('WEEKLY_JWT_SECRET must be at least 32 characters');
  return {
    databaseUrl: need('DATABASE_URL'),
    jwtSecret,
    turnstileSecret: need('TURNSTILE_SECRET_KEY'),
    turnstileHostname: process.env.TURNSTILE_HOSTNAME?.trim() || 'sightaud.com',
    resendKey: need('RESEND_API_KEY'),
    from: need('WEEKLY_FROM'),
    replyTo: process.env.WEEKLY_REPLY_TO?.trim() || '',
    publicUrl: (process.env.WEEKLY_PUBLIC_URL?.trim() || 'https://sightaud.com').replace(/\/$/, ''),
    originSecret: need('WEEKLY_ORIGIN_SECRET'),
  };
}
