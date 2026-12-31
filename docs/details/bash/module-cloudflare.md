# Audit only: Cloudflare and DNS in Bash

Check proxying, edge caching, TLS, DNSSEC, CAA, SPF and DMARC.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'https://example.com' --modules 'cloudflare'
echo "exit code $?"
```

Run it with: `bash audit.sh`

> Set CLOUDFLARE_API_TOKEN to a read-only token to also review your zone settings.
