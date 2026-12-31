# Audit several sites in Elixir

Loop over a list of sites and collect the exit codes.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Elixir 1.14 or newer. Reading JSON and HTTP use Mix.install.

## Code: `audit.exs`

```elixir
codes =
  for site <- ["https://example.com", "https://example.org"] do
    {_, code} = System.cmd(System.find_executable("npx"), ["-y", "@zubair-hussain/sightline", site, "--quiet"], into: IO.stream())
    code
  end

System.halt(if Enum.all?(codes, &(&1 == 0)), do: 0, else: 1)
```

Run it with: `elixir audit.exs`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
