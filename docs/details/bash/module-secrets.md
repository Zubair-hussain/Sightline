# Audit only: Exposed secrets in Bash

Check API keys, tokens and passwords in the page, scripts and source maps.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'https://example.com' --modules 'secrets'
echo "exit code $?"
```

Run it with: `bash audit.sh`
