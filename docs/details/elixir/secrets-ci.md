# Fail a build when a secret is found in Elixir

Exit with code 1 if anything is found.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Elixir 1.14 or newer. Reading JSON and HTTP use Mix.install.

## Code: `audit.exs`

```elixir
{_, code} = System.cmd(System.find_executable("npx"), ["-y", "@zubair-hussain/sightline", "secrets", "./my-project", "--fail-on-found"], into: IO.stream())
System.halt(code)
```

Run it with: `elixir audit.exs`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
