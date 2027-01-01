# Scan a website for secrets in Lua

Look for leaked keys in the page, its scripts, source maps and files such as /.env.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Lua 5.3 or newer. Reading JSON uses dkjson; HTTP uses the curl program.

## Code: `audit.lua`

```lua
local ok, _, code = os.execute('npx -y "@zubair-hussain/sightline" "secrets" "https://example.com"')
os.exit(code)
```

Run it with: `lua audit.lua`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
