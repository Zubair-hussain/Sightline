# Audit several sites in Lua

Loop over a list of sites and collect the exit codes.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Lua 5.3 or newer. Reading JSON uses dkjson; HTTP uses the curl program.

## Code: `audit.lua`

```lua
local failed = 0
for _, site in ipairs({ "https://example.com", "https://example.org" }) do
  local ok = os.execute('npx -y "@zubair-hussain/sightline" "' .. site .. '" --quiet')
  if not ok then failed = 1 end
end
os.exit(failed)
```

Run it with: `lua audit.lua`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
