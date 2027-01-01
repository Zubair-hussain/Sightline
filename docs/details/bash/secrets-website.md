# Scan a website for secrets in Bash

Look for leaked keys in the page, its scripts, source maps and files such as /.env.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'secrets' 'https://example.com'
echo "exit code $?"
```

Run it with: `bash audit.sh`
