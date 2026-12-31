# Export test cases as Markdown in Bash

A test plan you can paste into an issue or wiki.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'https://example.com' --test-cases 'tests.md'
echo "exit code $?"
```

Run it with: `bash audit.sh`
