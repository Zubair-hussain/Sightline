# Print only the score in Bash

Useful in scripts that only need the number.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'https://example.com' --quiet
echo "exit code $?"
```

Run it with: `bash audit.sh`
