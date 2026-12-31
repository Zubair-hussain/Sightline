# Ignore folders in Bash

Leave generated or vendored code out.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'unused' '.' --ignore 'vendor,generated'
echo "exit code $?"
```

Run it with: `bash audit.sh`
