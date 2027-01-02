# Check your site on localhost in PowerShell

See the link preview, what robots.txt allows each bot and which addresses are wrong, before you deploy. Works with a dev server in any language.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Windows PowerShell 5.1 or PowerShell 7.

## Code: `audit.ps1`

```powershell
npx -y '@zubair-hussain/sightline' 'local' '3000'
exit $LASTEXITCODE
```

Run it with: `powershell -ExecutionPolicy Bypass -File audit.ps1`

> Start your own dev server first and use its port. Without a port, `local` finds the running site itself.
