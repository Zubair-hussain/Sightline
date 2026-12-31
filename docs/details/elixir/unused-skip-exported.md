# Skip exported names in Elixir

For libraries, where exports are used by other projects.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Elixir 1.14 or newer. Reading JSON and HTTP use Mix.install.

## Code: `audit.exs`

```elixir
{_, code} = System.cmd(System.find_executable("npx"), ["-y", "@zubair-hussain/sightline", "unused", "./src", "--skip-exported"], into: IO.stream())
System.halt(code)
```

Run it with: `elixir audit.exs`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
