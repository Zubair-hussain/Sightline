# Sightline weekly reports

A separate backend, hosted on its own Netlify site, for people who ask to get their site audited every week.
It is used for that and nothing else. It has its own Postgres database and does not touch the audit servers.

```
visitor ──▶ sightaud.com (Cloudflare Worker, Turnstile) ──▶ this Netlify site ──▶ Neon Postgres
                                                              └──▶ Resend (emails)
```

## What it does

1. **Sign up** (`POST /api/weekly/subscribe`): name, email, site and a Cloudflare Turnstile token. The token is checked on the server, the request is rate limited (3 per email and 10 per address per day), and a confirmation email is sent.
2. **Confirm** (`GET /api/weekly/confirm?token=…`): the signed link in that email activates the subscription. It expires after 48 hours.
3. **Weekly send**: a scheduled function runs daily at 07:00 UTC and starts a background function. It audits each active site that has not had a report for about a week (20 per run), emails the score, the change since last week and the top fixes, and records the result.
4. **Unsubscribe** (`/api/weekly/unsubscribe?token=…`): every email carries the link and the one-click `List-Unsubscribe` header. Opening the link only shows a button, so mail scanners cannot unsubscribe anyone.

Only the sightaud.com Worker can reach it. Calls to the `netlify.app` address without the shared origin key get a 404.

## Data kept

`subscribers` (name, email, site, status, dates, last score), a short `report_history`, and `signup_attempts` with **hashes** of the address and email, deleted after 3 days. Nothing else.

## Set it up

1. **Database.** Create a free project at neon.tech. Copy the pooled connection string, put it in `weekly/.env` as `DATABASE_URL`, then run `npm install` and `npm run migrate` in this folder.
2. **Turnstile.** Cloudflare dashboard → Turnstile → Add widget for `sightaud.com`. Keep the **site key** (public) and **secret key**.
3. **Email.** Create a Resend account, add your sending domain, and add the DNS records it shows (SPF, DKIM, and a DMARC record such as `v=DMARC1; p=none; rua=mailto:you@your-domain`) in **Cloudflare → DNS**. Wait until Resend shows the domain as verified, then create an API key.
4. **Netlify.** New site from the GitHub repository with **Base directory `weekly`**. Add the variables from `.env.example` under Site configuration → Environment variables.
5. **Cloudflare Worker.** Set the Worker's `WEEKLY_ORIGIN` variable to the Netlify site address and its `WEEKLY_ORIGIN_SECRET` secret to the same value as above, then redeploy the Worker.
6. **Website.** Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` in the repository variables used by the Cloudflare deploy.

## Develop

```
npm install
npm test          # unit tests, no network or database needed
npm run typecheck
```
