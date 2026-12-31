# Audit several sites in PowerShell

Loop over a list of sites and collect the exit codes.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Windows PowerShell 5.1 or PowerShell 7.

## Code: `audit.ps1`

```powershell
$failed = 0
foreach ($site in 'https://example.com', 'https://example.org') {
  npx -y '@zubair-hussain/sightline' $site --quiet
  if ($LASTEXITCODE -ne 0) { $failed = 1 }
}
exit $failed
```

Run it with: `powershell -ExecutionPolicy Bypass -File audit.ps1`
