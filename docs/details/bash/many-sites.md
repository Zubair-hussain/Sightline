# Audit several sites in Bash

Loop over a list of sites and collect the exit codes.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
failed=0
for site in 'https://example.com' 'https://example.org'; do
  npx -y '@zubair-hussain/sightline' "$site" --quiet || failed=1
done
exit $failed
```

Run it with: `bash audit.sh`
