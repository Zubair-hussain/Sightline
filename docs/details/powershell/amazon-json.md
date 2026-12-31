# Save an Amazon audit as JSON in PowerShell

Keep the result for your own code.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Windows PowerShell 5.1 or PowerShell 7.

## Code: `audit.ps1`

```powershell
npx -y '@zubair-hussain/sightline' 'amazon' 'B08N5WRWNW' --json 'amazon.json'
exit $LASTEXITCODE
```

Run it with: `powershell -ExecutionPolicy Bypass -File audit.ps1`

> Needs your own APIFY_TOKEN in the environment. Apify bills your account for each product.
