/** Settings come from the Netlify site's environment variables. Nothing secret is ever written in the repository. */
export interface Env {
  databaseUrl: string;
  jwtSecret: string;
  turnstileSecret: string;
  turnstileHostname: string;
  /** Base address of the email sender app, for example https://sender.example (no trailing slash). */
  emailAppUrl: string;
  emailAppKey: string;
  publicUrl: string;
  originSecret: string;
}

const need = (name: string): string => {
  const v = process.env[name]?.trim();
  if (!v) throw new Error(`${name} is not set`);
  return v;
};

function emailAppUrl(): string {
  const url = need('EMAIL_APP_URL').replace(/\/+$/, '');
  if (!url.startsWith('https://')) throw new Error('EMAIL_APP_URL must start with https://');
  return url;
}

export function readEnv(): Env {
  const jwtSecret = need('WEEKLY_JWT_SECRET');
  if (jwtSecret.length < 32) throw new Error('WEEKLY_JWT_SECRET must be at least 32 characters');
  return {
    databaseUrl: need('DATABASE_URL'),
    jwtSecret,
    turnstileSecret: need('TURNSTILE_SECRET_KEY'),
    turnstileHostname: process.env.TURNSTILE_HOSTNAME?.trim() || 'sightaud.com',
    emailAppUrl: emailAppUrl(),
    emailAppKey: need('EMAIL_APP_KEY'),
    publicUrl: (process.env.WEEKLY_PUBLIC_URL?.trim() || 'https://sightaud.com').replace(/\/$/, ''),
    originSecret: need('WEEKLY_ORIGIN_SECRET'),
  };
}
