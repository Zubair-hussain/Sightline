# Crawl more pages in Bash

Raise the number of pages read for site-wide SEO checks (default 15).

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'https://example.com' --pages '50'
echo "exit code $?"
```

Run it with: `bash audit.sh`
