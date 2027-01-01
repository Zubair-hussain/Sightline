# Audit only: Cloudflare and DNS in Lua

Check proxying, edge caching, TLS, DNSSEC, CAA, SPF and DMARC.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Lua 5.3 or newer. Reading JSON uses dkjson; HTTP uses the curl program.

## Code: `audit.lua`

```lua
local ok, _, code = os.execute('npx -y "@zubair-hussain/sightline" "https://example.com" --modules "cloudflare"')
os.exit(code)
```

Run it with: `lua audit.lua`

> Set CLOUDFLARE_API_TOKEN to a read-only token to also review your zone settings.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
