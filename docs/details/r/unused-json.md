# Save unused code as JSON in R

For your own tooling.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- R 4 or newer. Reading JSON uses jsonlite; HTTP uses httr2.

## Code: `audit.R`

```r
code <- system2("npx", shQuote(c("-y", "@zubair-hussain/sightline", "unused", "./src", "--json", "unused.json")))
quit(status = code)
```

Run it with: `Rscript audit.R`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
