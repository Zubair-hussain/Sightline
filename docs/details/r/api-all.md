# Call your own server: every server audit in R

Audit every server audit with one POST request to a Sightline server you run. No npm package needed by the caller.

## You need

- R 4 or newer. Reading JSON uses jsonlite; HTTP uses httr2.

## Code: `audit.R`

```r
library(httr2)

response <- request("http://localhost:3000/api/audit") |>
  req_body_raw('{"url":"https://example.com","modules":["seo","hreflang","links","website","cloudflare","security"]}', "application/json") |>
  req_timeout(90) |>
  req_perform()
lines <- strsplit(trimws(resp_body_string(response)), "\n")[[1]]
cat(tail(lines, 1), "\n")
```

Run it with: `Rscript audit.R`

> Start your own server first: `docker run -p 3000:8080 ghcr.io/zubair-hussain/sightline:latest`, or `npm run web` in a clone of the repository. The answer is one JSON object per line; the last line holds the report.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
