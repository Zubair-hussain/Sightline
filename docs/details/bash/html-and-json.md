# Save HTML and JSON together in Bash

One audit, a report for people and one for programs.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'https://example.com' --html 'report.html' --json 'report.json'
echo "exit code $?"
```

Run it with: `bash audit.sh`
