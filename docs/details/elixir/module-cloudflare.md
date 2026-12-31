# Audit only: Cloudflare and DNS in Elixir

Check proxying, edge caching, TLS, DNSSEC, CAA, SPF and DMARC.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Elixir 1.14 or newer. Reading JSON and HTTP use Mix.install.

## Code: `audit.exs`

```elixir
{_, code} = System.cmd(System.find_executable("npx"), ["-y", "@zubair-hussain/sightline", "https://example.com", "--modules", "cloudflare"], into: IO.stream())
System.halt(code)
```

Run it with: `elixir audit.exs`

> Set CLOUDFLARE_API_TOKEN to a read-only token to also review your zone settings.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
