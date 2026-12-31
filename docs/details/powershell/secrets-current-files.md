# Scan current files only in PowerShell

Skip Git history and scan what is in the folder now.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Windows PowerShell 5.1 or PowerShell 7.

## Code: `audit.ps1`

```powershell
npx -y '@zubair-hussain/sightline' 'secrets' './my-project' --no-history
exit $LASTEXITCODE
```

Run it with: `powershell -ExecutionPolicy Bypass -File audit.ps1`
