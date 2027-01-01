# Save an Amazon audit as JSON in Elixir

Keep the result for your own code.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Elixir 1.14 or newer. Reading JSON and HTTP use Mix.install.

## Code: `audit.exs`

```elixir
{_, code} = System.cmd(System.find_executable("npx"), ["-y", "@zubair-hussain/sightline", "amazon", "B08N5WRWNW", "--json", "amazon.json"], into: IO.stream())
System.halt(code)
```

Run it with: `elixir audit.exs`

> Needs your own APIFY_TOKEN in the environment. Apify bills your account for each product.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
