# Audit several sites in R

Loop over a list of sites and collect the exit codes.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- R 4 or newer. Reading JSON uses jsonlite; HTTP uses httr2.

## Code: `audit.R`

```r
failed <- 0
for (site in c("https://example.com", "https://example.org")) {
  code <- system2("npx", shQuote(c("-y", "@zubair-hussain/sightline", site, "--quiet")))
  if (code != 0) failed <- 1
}
quit(status = failed)
```

Run it with: `Rscript audit.R`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
