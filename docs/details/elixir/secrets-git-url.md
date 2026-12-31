# Scan a Git URL for secrets in Elixir

Clone to a temporary folder and scan the whole history.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Elixir 1.14 or newer. Reading JSON and HTTP use Mix.install.

## Code: `audit.exs`

```elixir
{_, code} = System.cmd(System.find_executable("npx"), ["-y", "@zubair-hussain/sightline", "secrets", "https://github.com/your-name/your-repo.git"], into: IO.stream())
System.halt(code)
```

Run it with: `elixir audit.exs`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
