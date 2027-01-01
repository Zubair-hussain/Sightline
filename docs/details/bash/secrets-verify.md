# Check whether found keys still work in Bash

Ask each provider with one read-only request.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'secrets' './my-project' --verify --i-own-this
echo "exit code $?"
```

Run it with: `bash audit.sh`

> Only for your own site or code: this sends each found key to its provider.
