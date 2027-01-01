# Read the warnings in R

Run an audit and loop over every warning.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- R 4 or newer. Reading JSON uses jsonlite; HTTP uses httr2.

## Code: `audit.R`

```r
library(jsonlite)

code <- system2("npx", shQuote(c("-y", "@zubair-hussain/sightline", "https://example.com", "--json", "report.json")))
report <- fromJSON("report.json", simplifyVector = FALSE)
cat("Score", report$score, "\n")
for (name in names(report$categories)) {
  for (check in report$categories[[name]]$checks) {
    if (check$status == "warn") cat(name, check$title, "-", check$fix, "\n")
  }
}
```

Run it with: `Rscript audit.R`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
