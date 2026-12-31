# Read failed checks: Cloudflare and DNS in C#

Run only the Cloudflare and DNS audit and loop over what failed.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- .NET 8 or newer.

## Code: `Program.cs`

```csharp
using System.Diagnostics;
using System.Text.Json;

var npx = OperatingSystem.IsWindows() ? "npx.cmd" : "npx";
Process.Start(npx, new[] { "-y", "@zubair-hussain/sightline", "https://example.com", "--modules", "cloudflare", "--json", "report.json" }).WaitForExit();

using var doc = JsonDocument.Parse(File.ReadAllText("report.json"));
Console.WriteLine($"Score {doc.RootElement.GetProperty("score")}");
foreach (var category in doc.RootElement.GetProperty("categories").EnumerateObject())
    foreach (var check in category.Value.GetProperty("checks").EnumerateArray())
        if (check.GetProperty("status").GetString() == "fail")
            Console.WriteLine($"{category.Name} {check.GetProperty("title")} - {check.GetProperty("fix")}");
```

Run it with: `dotnet run`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
