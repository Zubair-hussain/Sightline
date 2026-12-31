# Call your own server: every server audit in C#

Audit every server audit with one POST request to a Sightline server you run. No npm package needed by the caller.

## You need

- .NET 8 or newer.

## Code: `Program.cs`

```csharp
using System.Text;

using var client = new HttpClient();
var content = new StringContent("{\"url\":\"https://example.com\",\"modules\":[\"seo\",\"hreflang\",\"links\",\"website\",\"cloudflare\",\"security\"]}", Encoding.UTF8, "application/json");
var response = await client.PostAsync("http://localhost:3000/api/audit", content);
response.EnsureSuccessStatusCode();
var lines = (await response.Content.ReadAsStringAsync()).Trim().Split('\n');
Console.WriteLine(lines[^1]);
```

Run it with: `dotnet run`

> Start your own server first: `docker run -p 3000:8080 ghcr.io/zubair-hussain/sightline:latest`, or `npm run web` in a clone of the repository. The answer is one JSON object per line; the last line holds the report.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
