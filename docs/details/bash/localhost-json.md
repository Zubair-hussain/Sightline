# Save the localhost check as JSON in Bash

The preview, every bot, every address and every check, for your own code.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'local' '3000' --json 'localhost.json'
echo "exit code $?"
```

Run it with: `bash audit.sh`

> Start your own dev server first and use its port. Without a port, `local` finds the running site itself.
