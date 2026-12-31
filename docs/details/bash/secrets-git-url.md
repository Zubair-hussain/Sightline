# Scan a Git URL for secrets in Bash

Clone to a temporary folder and scan the whole history.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'secrets' 'https://github.com/your-name/your-repo.git'
echo "exit code $?"
```

Run it with: `bash audit.sh`
