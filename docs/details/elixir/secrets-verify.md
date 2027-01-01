# Check whether found keys still work in Elixir

Ask each provider with one read-only request.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Elixir 1.14 or newer. Reading JSON and HTTP use Mix.install.

## Code: `audit.exs`

```elixir
{_, code} = System.cmd(System.find_executable("npx"), ["-y", "@zubair-hussain/sightline", "secrets", "./my-project", "--verify", "--i-own-this"], into: IO.stream())
System.halt(code)
```

Run it with: `elixir audit.exs`

> Only for your own site or code: this sends each found key to its provider.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
