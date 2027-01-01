# Scan current files only in Bash

Skip Git history and scan what is in the folder now.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'secrets' './my-project' --no-history
echo "exit code $?"
```

Run it with: `bash audit.sh`
