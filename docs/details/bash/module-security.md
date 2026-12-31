# Audit only: Cloudflare security in Bash

Check Content-Security-Policy, email spoofing, subdomain takeover and exposed origins.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'https://example.com' --modules 'security'
echo "exit code $?"
```

Run it with: `bash audit.sh`

> Set CLOUDFLARE_API_TOKEN to a read-only token to also review your zone settings.
