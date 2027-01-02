# Sightline weekly reports

A separate backend, hosted on its own Netlify site, for people who ask to get their site audited every week.
It is used for that and nothing else. It has its own Postgres database and does not touch the audit servers.

```
visitor ──▶ sightaud.com (Cloudflare Worker, Turnstile) ──▶ this Netlify site ──▶ Neon Postgres
                                                              └──▶ email sender app (sends the weekly reports)
```

## What it does

1. **Sign up** (`POST /api/weekly/subscribe`): name, email, site and a Cloudflare Turnstile token. The token is checked on the server and the request is rate limited (3 per email and 10 per address per day).
2. **Hand-off:** the subscriber is stored in Postgres and sent to the email sender app (`POST /api/outreach/report-subscribers/` with a bearer key). If the app is down, or answers that it sent no confirmation email, the visitor is asked to retry.
3. **Confirm:** the email sender app emails a confirmation link. No report is sent until the person presses the button in it.
4. **Weekly send and unsubscribe:** done by the email sender app, which puts its own one-click unsubscribe link in every email. This backend sends no email.

Only the sightaud.com Worker can reach it. Calls to the `netlify.app` address without the shared origin key get a 404.

4. **Share pictures** (`/api/og-image`): asks Google's Nano Banana 3 for a background, through Netlify's AI Gateway. Off until `OG_AI=on`, with a limit per person and per month. See [docs/share-pictures.md](../docs/share-pictures.md).

## Data kept

`subscribers` (name, email, site, status, dates, last score), a short `report_history`, and `signup_attempts` with **hashes** of the address and email, deleted after 3 days. Nothing else.

## Set it up

1. **Database.** Create a free project at neon.tech. Copy the pooled connection string, put it in `weekly/.env` as `DATABASE_URL`, then run `npm install` and `npm run migrate` in this folder.
2. **Turnstile.** Cloudflare dashboard → Turnstile → Add widget for `sightaud.com`. Keep the **site key** (public) and **secret key**.
3. **Email sender app.** Set `EMAIL_APP_URL` to its base address and `EMAIL_APP_KEY` to the bearer key it expects. The app must have `REPORT_DRY_RUN=False`; while it is `True` it sends nothing, not even the confirmation, and every sign-up here is refused.
4. **Netlify.** New site from the GitHub repository with **Base directory `weekly`**. Add the variables from `.env.example` under Site configuration → Environment variables.
5. **Cloudflare Worker.** Set the Worker's `WEEKLY_ORIGIN` variable to the Netlify site address and its `WEEKLY_ORIGIN_SECRET` secret to the same value as above, then redeploy the Worker.
6. **Website.** Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` in the repository variables used by the Cloudflare deploy.

## A second copy on Vercel

The same code also runs on Vercel, so sign-ups keep working if one host is down.

1. New Vercel project from the same repository with **Root Directory `weekly`**. `vercel.json` has the rest.
2. Add the same variables, with the **same values**, as on Netlify. Both copies use one database, so limits and duplicates are shared.
3. Open `/healthz` on the new address. It says `ok` when every variable is set.
4. Set the Worker's `WEEKLY_ORIGIN` to both addresses with a comma between them, then redeploy the Worker. Sign-ups are shared between them, and when one cannot be reached the other is tried.

## Develop

```
npm install
npm test          # unit tests, no network or database needed
npm run typecheck
```
