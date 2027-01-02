# Compare localhost with your public address in Bash

Check that the canonical link, og:url, sitemap and robots.txt all use the address the site will have.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'local' 'localhost:3000/about' --site 'https://example.com'
echo "exit code $?"
```

Run it with: `bash audit.sh`

> Start your own dev server first and use its port. Without a port, `local` finds the running site itself.
