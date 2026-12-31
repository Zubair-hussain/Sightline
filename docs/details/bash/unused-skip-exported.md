# Skip exported names in Bash

For libraries, where exports are used by other projects.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'unused' './src' --skip-exported
echo "exit code $?"
```

Run it with: `bash audit.sh`
