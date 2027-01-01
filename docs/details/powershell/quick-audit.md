# Run your first audit in PowerShell

Audit a site and print the score and every problem found.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Windows PowerShell 5.1 or PowerShell 7.

## Code: `audit.ps1`

```powershell
npx -y '@zubair-hussain/sightline' 'https://example.com'
exit $LASTEXITCODE
```

Run it with: `powershell -ExecutionPolicy Bypass -File audit.ps1`
