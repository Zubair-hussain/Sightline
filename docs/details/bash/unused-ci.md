# Fail a build on unused code in Bash

Exit with code 1 if anything unused is found.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'unused' './src' --fail-on-found
echo "exit code $?"
```

Run it with: `bash audit.sh`
