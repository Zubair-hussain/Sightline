# Save an HTML report in Bash

Write a standalone report styled like the audited site.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'https://example.com' --html 'report.html'
echo "exit code $?"
```

Run it with: `bash audit.sh`
