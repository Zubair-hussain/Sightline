# Check your site on localhost in Bash

See the link preview, what robots.txt allows each bot and which addresses are wrong, before you deploy. Works with a dev server in any language.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'local' '3000'
echo "exit code $?"
```

Run it with: `bash audit.sh`

> Start your own dev server first and use its port. Without a port, `local` finds the running site itself.
