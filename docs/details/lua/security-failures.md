# Read failed checks: Cloudflare security in Lua

Run only the Cloudflare security audit and loop over what failed.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Lua 5.3 or newer. Reading JSON uses dkjson; HTTP uses the curl program.

## Code: `audit.lua`

```lua
local json = require("dkjson")

os.execute('npx -y "@zubair-hussain/sightline" "https://example.com" --modules "security" --json "report.json"')
local file = assert(io.open("report.json", "r"))
local report = json.decode(file:read("a"))
file:close()
print("Score", report.score)
for name, category in pairs(report.categories) do
  for _, check in ipairs(category.checks) do
    if check.status == "fail" then print(name, check.title, "-", check.fix) end
  end
end
```

Run it with: `lua audit.lua`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
