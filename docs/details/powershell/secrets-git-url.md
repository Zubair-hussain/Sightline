# Scan a Git URL for secrets in PowerShell

Clone to a temporary folder and scan the whole history.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Windows PowerShell 5.1 or PowerShell 7.

## Code: `audit.ps1`

```powershell
npx -y '@zubair-hussain/sightline' 'secrets' 'https://github.com/your-name/your-repo.git'
exit $LASTEXITCODE
```

Run it with: `powershell -ExecutionPolicy Bypass -File audit.ps1`
