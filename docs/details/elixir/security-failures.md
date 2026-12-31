# Read failed checks: Cloudflare security in Elixir

Run only the Cloudflare security audit and loop over what failed.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Elixir 1.14 or newer. Reading JSON and HTTP use Mix.install.

## Code: `audit.exs`

```elixir
Mix.install([:jason])

{_, code} = System.cmd(System.find_executable("npx"), ["-y", "@zubair-hussain/sightline", "https://example.com", "--modules", "security", "--json", "report.json"], into: IO.stream())
IO.puts("exit code #{code}")
report = "report.json" |> File.read!() |> Jason.decode!()
IO.puts("Score #{report["score"]}")

for {name, category} <- report["categories"], check <- category["checks"], check["status"] == "fail" do
  IO.puts("#{name} #{check["title"]} - #{check["fix"]}")
end
```

Run it with: `elixir audit.exs`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
