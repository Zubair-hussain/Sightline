# Scan a Git URL for secrets in R

Clone to a temporary folder and scan the whole history.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- R 4 or newer. Reading JSON uses jsonlite; HTTP uses httr2.

## Code: `audit.R`

```r
code <- system2("npx", shQuote(c("-y", "@zubair-hussain/sightline", "secrets", "https://github.com/your-name/your-repo.git")))
quit(status = code)
```

Run it with: `Rscript audit.R`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
