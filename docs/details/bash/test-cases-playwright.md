# Export Playwright tests in Bash

A TypeScript test file for Playwright, built from the audit.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'https://example.com' --test-cases 'site.spec.ts'
echo "exit code $?"
```

Run it with: `bash audit.sh`
