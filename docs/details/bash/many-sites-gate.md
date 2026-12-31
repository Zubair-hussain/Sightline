# Gate several sites in Bash

Fail if any site in a list scores below 80.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
failed=0
for site in 'https://example.com' 'https://example.org'; do
  npx -y '@zubair-hussain/sightline' "$site" --quiet --fail-under 80 || failed=1
done
exit $failed
```

Run it with: `bash audit.sh`
