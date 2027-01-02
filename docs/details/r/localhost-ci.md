# Stop a deploy when a localhost check fails in R

Start your site in CI, then exit with code 1 when something fails.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- R 4 or newer. Reading JSON uses jsonlite; HTTP uses httr2.

## Code: `audit.R`

```r
code <- system2("npx", shQuote(c("-y", "@zubair-hussain/sightline", "local", "3000", "--fail-on-found")))
quit(status = code)
```

Run it with: `Rscript audit.R`

> Start your own dev server first and use its port. Without a port, `local` finds the running site itself.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
