# Check your site on localhost in C#

See the link preview, what robots.txt allows each bot and which addresses are wrong, before you deploy. Works with a dev server in any language.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- .NET 8 or newer.

## Code: `Program.cs`

```csharp
using System.Diagnostics;

var npx = OperatingSystem.IsWindows() ? "npx.cmd" : "npx";
var process = Process.Start(npx, new[] { "-y", "@zubair-hussain/sightline", "local", "3000" });
process.WaitForExit();
return process.ExitCode;
```

Run it with: `dotnet run`

> Start your own dev server first and use its port. Without a port, `local` finds the running site itself.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
