# Save an Amazon audit as JSON in Bash

Keep the result for your own code.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'amazon' 'B08N5WRWNW' --json 'amazon.json'
echo "exit code $?"
```

Run it with: `bash audit.sh`

> Needs your own APIFY_TOKEN in the environment. Apify bills your account for each product.
