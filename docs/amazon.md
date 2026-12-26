# Amazon listing audit

Reads one Amazon product through the Apify Actor [junglee/amazon-crawler](https://apify.com/junglee/amazon-crawler) and scores the listing: title, bullet points, description, images, price, stock, rating, reviews, brand and category. Every problem comes with a fix. The score is Sightline's own. It says how complete a listing is, not where Amazon will rank it.

## Set it up

1. Copy your token from Apify Console > Settings > API & Integrations.
2. Set `APIFY_TOKEN` on each API replica (Vercel, Netlify, Render) in the host's secret settings. Never commit it.
3. Set `INTELLIGENCE_TOKEN` to a long random string if it is not set yet. Without it the routes answer 503.

## Use it

Command line, with `APIFY_TOKEN` in your environment:

```
sightline amazon https://www.amazon.com/dp/B09X7MPX8L
sightline amazon B09X7MPX8L --marketplace de --json listing.json
```

API, in two steps because a lookup can take longer than one request may last:

```
POST /api/amazon/listing   { "product": "B09X7MPX8L", "marketplace": "com" }   -> { "runId": "..." }
POST /api/amazon/result    { "runId": "..." }                                   -> { "status": "running" }, later { "status": "done", "report": ... }
```

Both need `Authorization: Bearer <INTELLIGENCE_TOKEN>`.

## Cost and safety

- Apify bills your account for each product. Each run asks for one product and carries a spending limit, `APIFY_MAX_CHARGE_USD` (default $0.05).
- The routes are for the owner only, because a public form would let anyone spend your money. Asking for the same product again within an hour reuses the last run on the same server.
- Only product links on Amazon's own domains, or a 10-character ASIN, are accepted. The token is sent in a header, never in an address, and never appears in an error.
- A run id is accepted only if it belongs to this Actor, so other runs in your Apify account stay private.
