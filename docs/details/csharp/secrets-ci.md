# Fail a build when a secret is found in C#

Exit with code 1 if anything is found.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- .NET 8 or newer.

## Code: `Program.cs`

```csharp
using System.Diagnostics;

var npx = OperatingSystem.IsWindows() ? "npx.cmd" : "npx";
var process = Process.Start(npx, new[] { "-y", "@zubair-hussain/sightline", "secrets", "./my-project", "--fail-on-found" });
process.WaitForExit();
return process.ExitCode;
```

Run it with: `dotnet run`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
