# Fail a build on a low score in R

Exit with code 1 when the overall score is below 80.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- R 4 or newer. Reading JSON uses jsonlite; HTTP uses httr2.

## Code: `audit.R`

```r
code <- system2("npx", shQuote(c("-y", "@zubair-hussain/sightline", "https://example.com", "--fail-under", "80")))
quit(status = code)
```

Run it with: `Rscript audit.R`

> Exit codes: 0 passed, 1 below the threshold, 2 the audit could not run.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
