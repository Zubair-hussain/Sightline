# Audit only: Cloudflare security in R

Check Content-Security-Policy, email spoofing, subdomain takeover and exposed origins.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- R 4 or newer. Reading JSON uses jsonlite; HTTP uses httr2.

## Code: `audit.R`

```r
code <- system2("npx", shQuote(c("-y", "@zubair-hussain/sightline", "https://example.com", "--modules", "security")))
quit(status = code)
```

Run it with: `Rscript audit.R`

> Set CLOUDFLARE_API_TOKEN to a read-only token to also review your zone settings.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
