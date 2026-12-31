# Choose the log file in Bash

Write the findings to a file you name.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- curl for the API and jq for reading JSON.

## Code: `audit.sh`

```bash
#!/usr/bin/env bash
npx -y '@zubair-hussain/sightline' 'unused' './src' --log 'unused.log'
echo "exit code $?"
```

Run it with: `bash audit.sh`
