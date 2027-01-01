# Audit only: Exposed secrets in C#

Check API keys, tokens and passwords in the page, scripts and source maps.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- .NET 8 or newer.

## Code: `Program.cs`

```csharp
using System.Diagnostics;

var npx = OperatingSystem.IsWindows() ? "npx.cmd" : "npx";
var process = Process.Start(npx, new[] { "-y", "@zubair-hussain/sightline", "https://example.com", "--modules", "secrets" });
process.WaitForExit();
return process.ExitCode;
```

Run it with: `dotnet run`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
