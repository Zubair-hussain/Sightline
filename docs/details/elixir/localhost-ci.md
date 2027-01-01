# Stop a deploy when a localhost check fails in Elixir

Start your site in CI, then exit with code 1 when something fails.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Elixir 1.14 or newer. Reading JSON and HTTP use Mix.install.

## Code: `audit.exs`

```elixir
{_, code} = System.cmd(System.find_executable("npx"), ["-y", "@zubair-hussain/sightline", "local", "3000", "--fail-on-found"], into: IO.stream())
System.halt(code)
```

Run it with: `elixir audit.exs`

> Start your own dev server first and use its port. Without a port, `local` finds the running site itself.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
