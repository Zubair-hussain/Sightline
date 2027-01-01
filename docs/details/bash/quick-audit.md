# Run your first audit in Bash

Audit a site and print the score and every problem found.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'https://example.com'
echo "exit code $?"
```

Run it with: `bash audit.sh`
