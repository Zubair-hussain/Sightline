# Audit a listing on another marketplace in PowerShell

Choose the Amazon site, here Germany.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Windows PowerShell 5.1 or PowerShell 7.

## Code: `audit.ps1`

```powershell
npx -y '@zubair-hussain/sightline' 'amazon' 'B08N5WRWNW' --marketplace 'de'
exit $LASTEXITCODE
```

Run it with: `powershell -ExecutionPolicy Bypass -File audit.ps1`

> Needs your own APIFY_TOKEN in the environment. Apify bills your account for each product.
