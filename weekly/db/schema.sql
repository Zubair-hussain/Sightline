-- Sightline weekly reports. This database exists only for the weekly report feature.
-- Run with: npm run migrate   (needs DATABASE_URL)

CREATE TABLE IF NOT EXISTS subscribers (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text NOT NULL,
  name          text NOT NULL,
  site_url      text NOT NULL,
  status        text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'unsubscribed')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  confirmed_at  timestamptz,
  unsubscribed_at timestamptz,
  last_sent_at  timestamptz,
  last_score    integer,
  send_failures integer NOT NULL DEFAULT 0
);
-- One row per email and site, case-insensitive.
CREATE UNIQUE INDEX IF NOT EXISTS subscribers_email_site ON subscribers (lower(email), site_url);
CREATE INDEX IF NOT EXISTS subscribers_due ON subscribers (status, last_sent_at);

-- Every signup attempt, used for rate limiting. Holds a hash of the IP, never the address.
CREATE TABLE IF NOT EXISTS signup_attempts (
  id         bigserial PRIMARY KEY,
  ip_hash    text NOT NULL,
  email_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS signup_attempts_ip ON signup_attempts (ip_hash, created_at);
CREATE INDEX IF NOT EXISTS signup_attempts_email ON signup_attempts (email_hash, created_at);

-- A short history so each report can say what changed since last week.
CREATE TABLE IF NOT EXISTS report_history (
  id            bigserial PRIMARY KEY,
  subscriber_id uuid NOT NULL REFERENCES subscribers (id) ON DELETE CASCADE,
  score         integer,
  fails         integer NOT NULL DEFAULT 0,
  warns         integer NOT NULL DEFAULT 0,
  sent_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS report_history_sub ON report_history (subscriber_id, sent_at DESC);

-- When each person asked for their report: weekday (0 = Sunday), rounded hour (0-23) and their time zone.
ALTER TABLE subscribers ADD COLUMN IF NOT EXISTS send_day integer NOT NULL DEFAULT 1 CHECK (send_day BETWEEN 0 AND 6);
ALTER TABLE subscribers ADD COLUMN IF NOT EXISTS send_hour integer NOT NULL DEFAULT 9 CHECK (send_hour BETWEEN 0 AND 23);
ALTER TABLE subscribers ADD COLUMN IF NOT EXISTS timezone text NOT NULL DEFAULT 'UTC';
