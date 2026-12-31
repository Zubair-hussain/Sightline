# Gate several sites in C#

Fail if any site in a list scores below 80.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- .NET 8 or newer.

## Code: `Program.cs`

```csharp
using System.Diagnostics;

var npx = OperatingSystem.IsWindows() ? "npx.cmd" : "npx";
var failed = 0;
foreach (var site in new[] { "https://example.com", "https://example.org" })
{
    var process = Process.Start(npx, new[] { "-y", "@zubair-hussain/sightline", site, "--quiet", "--fail-under", "80" });
    process.WaitForExit();
    if (process.ExitCode != 0) failed = 1;
}
return failed;
```

Run it with: `dotnet run`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
