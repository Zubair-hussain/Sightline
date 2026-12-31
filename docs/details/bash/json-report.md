# Save a JSON report in Bash

Write the full result for your own code to read.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'https://example.com' --json 'report.json'
echo "exit code $?"
```

Run it with: `bash audit.sh`
