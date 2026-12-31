# Fail a build when a secret is found in PowerShell

Exit with code 1 if anything is found.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Windows PowerShell 5.1 or PowerShell 7.

## Code: `audit.ps1`

```powershell
npx -y '@zubair-hussain/sightline' 'secrets' './my-project' --fail-on-found
exit $LASTEXITCODE
```

Run it with: `powershell -ExecutionPolicy Bypass -File audit.ps1`
