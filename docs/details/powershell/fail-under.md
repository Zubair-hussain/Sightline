# Fail a build on a low score in PowerShell

Exit with code 1 when the overall score is below 80.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Windows PowerShell 5.1 or PowerShell 7.

## Code: `audit.ps1`

```powershell
npx -y '@zubair-hussain/sightline' 'https://example.com' --fail-under '80'
exit $LASTEXITCODE
```

Run it with: `powershell -ExecutionPolicy Bypass -File audit.ps1`

> Exit codes: 0 passed, 1 below the threshold, 2 the audit could not run.
