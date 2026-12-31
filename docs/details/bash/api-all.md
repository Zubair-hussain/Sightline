# Call your own server: every server audit in Bash

Audit every server audit with one POST request to a Sightline server you run. No npm package needed by the caller.

## You need

- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
curl -sS --fail -X POST 'http://localhost:3000/api/audit' \
  -H 'content-type: application/json' \
  -d '{"url":"https://example.com","modules":["seo","hreflang","links","website","cloudflare","security"]}' | tail -n 1 | jq '.report.score // .error'
```

Run it with: `bash audit.sh`

> Start your own server first: `docker run -p 3000:8080 ghcr.io/zubair-hussain/sightline:latest`, or `npm run web` in a clone of the repository. The answer is one JSON object per line; the last line holds the report.
