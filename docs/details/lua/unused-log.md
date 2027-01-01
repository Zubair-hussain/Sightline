# Choose the log file in Lua

Write the findings to a file you name.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Lua 5.3 or newer. Reading JSON uses dkjson; HTTP uses the curl program.

## Code: `audit.lua`

```lua
local ok, _, code = os.execute('npx -y "@zubair-hussain/sightline" "unused" "./src" --log "unused.log"')
os.exit(code)
```

Run it with: `lua audit.lua`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
