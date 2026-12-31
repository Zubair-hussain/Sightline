# Save secret findings as JSON in Bash

Values are masked in the file.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'secrets' './my-project' --json 'secrets.json'
echo "exit code $?"
```

Run it with: `bash audit.sh`
