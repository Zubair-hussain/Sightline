# Save unused code as JSON in Bash

For your own tooling.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'unused' './src' --json 'unused.json'
echo "exit code $?"
```

Run it with: `bash audit.sh`
