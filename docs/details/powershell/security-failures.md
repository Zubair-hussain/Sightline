# Read failed checks: Cloudflare security in PowerShell

Run only the Cloudflare security audit and loop over what failed.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Windows PowerShell 5.1 or PowerShell 7.

## Code: `audit.ps1`

```powershell
npx -y '@zubair-hussain/sightline' 'https://example.com' '--modules' 'security' '--json' 'report.json'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$report = Get-Content report.json -Raw -Encoding UTF8 | ConvertFrom-Json
"Score $($report.score)"
foreach ($category in $report.categories.PSObject.Properties) {
  $category.Value.checks | Where-Object status -eq 'fail' |
    ForEach-Object { "$($category.Name) $($_.title) - $($_.fix)" }
}
```

Run it with: `powershell -ExecutionPolicy Bypass -File audit.ps1`
