# Call your own server: every server audit in Elixir

Audit every server audit with one POST request to a Sightline server you run. No npm package needed by the caller.

## You need

- Elixir 1.14 or newer. Reading JSON and HTTP use Mix.install.

## Code: `audit.exs`

```elixir
Mix.install([:req])

response = Req.post!("http://localhost:3000/api/audit", body: ~s({"url":"https://example.com","modules":["seo","hreflang","links","website","cloudflare","security"]}), headers: [{"content-type", "application/json"}], receive_timeout: 90_000, decode_body: false)
response.body |> String.trim() |> String.split("\n") |> List.last() |> IO.puts()
```

Run it with: `elixir audit.exs`

> Start your own server first: `docker run -p 3000:8080 ghcr.io/zubair-hussain/sightline:latest`, or `npm run web` in a clone of the repository. The answer is one JSON object per line; the last line holds the report.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
