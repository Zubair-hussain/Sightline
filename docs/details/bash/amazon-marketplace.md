# Audit a listing on another marketplace in Bash

Choose the Amazon site, here Germany.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'amazon' 'B08N5WRWNW' --marketplace 'de'
echo "exit code $?"
```

Run it with: `bash audit.sh`

> Needs your own APIFY_TOKEN in the environment. Apify bills your account for each product.
