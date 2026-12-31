# Export test cases as CSV in Bash

A launch-day test plan that opens in Excel or Google Sheets.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'https://example.com' --test-cases 'tests.csv'
echo "exit code $?"
```

Run it with: `bash audit.sh`
