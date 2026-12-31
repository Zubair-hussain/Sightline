# Call your own server: every server audit in Lua

Audit every server audit with one POST request to a Sightline server you run. No npm package needed by the caller.

## You need

- Lua 5.3 or newer. Reading JSON uses dkjson; HTTP uses the curl program.

## Code: `audit.lua`

```lua
local body = [[{"url":"https://example.com","modules":["seo","hreflang","links","website","cloudflare","security"]}]]
local file = assert(io.open("body.json", "w"))
file:write(body)
file:close()
local pipe = assert(io.popen('curl -sS -X POST "http://localhost:3000/api/audit" -H "content-type: application/json" -d @body.json'))
local last
for line in pipe:lines() do last = line end
pipe:close()
print(last)
```

Run it with: `lua audit.lua`

> Start your own server first: `docker run -p 3000:8080 ghcr.io/zubair-hussain/sightline:latest`, or `npm run web` in a clone of the repository. The answer is one JSON object per line; the last line holds the report.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
