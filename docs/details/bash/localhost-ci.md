# Stop a deploy when a localhost check fails in Bash

Start your site in CI, then exit with code 1 when something fails.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'local' '3000' --fail-on-found
echo "exit code $?"
```

Run it with: `bash audit.sh`

> Start your own dev server first and use its port. Without a port, `local` finds the running site itself.
