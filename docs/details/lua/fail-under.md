# Fail a build on a low score in Lua

Exit with code 1 when the overall score is below 80.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Lua 5.3 or newer. Reading JSON uses dkjson; HTTP uses the curl program.

## Code: `audit.lua`

```lua
local ok, _, code = os.execute('npx -y "@zubair-hussain/sightline" "https://example.com" --fail-under "80"')
os.exit(code)
```

Run it with: `lua audit.lua`

> Exit codes: 0 passed, 1 below the threshold, 2 the audit could not run.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
