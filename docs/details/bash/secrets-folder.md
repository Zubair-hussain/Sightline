# Scan a folder for secrets in Bash

Scan local files; in a Git repository every commit is read.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'secrets' './my-project'
echo "exit code $?"
```

Run it with: `bash audit.sh`
