# Read failed checks: Cloudflare security in Bash

Run only the Cloudflare security audit and loop over what failed.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'https://example.com' '--modules' 'security' '--json' 'report.json'
jq -r '.score' report.json
jq -r '.categories | to_entries[] | .key as $name | .value.checks[] | select(.status == "fail") | "\($name) \(.title) - \(.fix)"' report.json
```

Run it with: `bash audit.sh`
