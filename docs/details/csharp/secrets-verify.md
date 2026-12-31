# Check whether found keys still work in C#

Ask each provider with one read-only request.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- .NET 8 or newer.

## Code: `Program.cs`

```csharp
using System.Diagnostics;

var npx = OperatingSystem.IsWindows() ? "npx.cmd" : "npx";
var process = Process.Start(npx, new[] { "-y", "@zubair-hussain/sightline", "secrets", "./my-project", "--verify", "--i-own-this" });
process.WaitForExit();
return process.ExitCode;
```

Run it with: `dotnet run`

> Only for your own site or code: this sends each found key to its provider.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
