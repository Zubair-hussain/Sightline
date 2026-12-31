# Audit only: Cloudflare and DNS in PowerShell

Check proxying, edge caching, TLS, DNSSEC, CAA, SPF and DMARC.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Windows PowerShell 5.1 or PowerShell 7.

## Code: `audit.ps1`

```powershell
npx -y '@zubair-hussain/sightline' 'https://example.com' --modules 'cloudflare'
exit $LASTEXITCODE
```

Run it with: `powershell -ExecutionPolicy Bypass -File audit.ps1`

> Set CLOUDFLARE_API_TOKEN to a read-only token to also review your zone settings.
