# Fail a build on a low score in Bash

Exit with code 1 when the overall score is below 80.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'https://example.com' --fail-under '80'
echo "exit code $?"
```

Run it with: `bash audit.sh`

> Exit codes: 0 passed, 1 below the threshold, 2 the audit could not run.
