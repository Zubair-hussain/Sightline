# Fail a build on a low score in Elixir

Exit with code 1 when the overall score is below 80.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Elixir 1.14 or newer. Reading JSON and HTTP use Mix.install.

## Code: `audit.exs`

```elixir
{_, code} = System.cmd(System.find_executable("npx"), ["-y", "@zubair-hussain/sightline", "https://example.com", "--fail-under", "80"], into: IO.stream())
System.halt(code)
```

Run it with: `elixir audit.exs`

> Exit codes: 0 passed, 1 below the threshold, 2 the audit could not run.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
