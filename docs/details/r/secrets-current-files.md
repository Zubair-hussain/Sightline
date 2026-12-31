# Scan current files only in R

Skip Git history and scan what is in the folder now.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- R 4 or newer. Reading JSON uses jsonlite; HTTP uses httr2.

## Code: `audit.R`

```r
code <- system2("npx", shQuote(c("-y", "@zubair-hussain/sightline", "secrets", "./my-project", "--no-history")))
quit(status = code)
```

Run it with: `Rscript audit.R`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
