# Audit only: Cloudflare and DNS in TypeScript

Check proxying, edge caching, TLS, DNSSEC, CAA, SPF and DMARC.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Node.js 22.18 or newer (runs .mts files directly).

## Code: `audit.mts`

```ts
import { spawnSync } from 'node:child_process';

const args = ['-y', '@zubair-hussain/sightline', 'https://example.com', '--modules', 'cloudflare'];
const { status } = process.platform === 'win32'
  ? spawnSync('cmd', ['/c', 'npx', ...args], { stdio: 'inherit' })
  : spawnSync('npx', args, { stdio: 'inherit' });
process.exit(status ?? 2);
```

Run it with: `node audit.mts`

> Set CLOUDFLARE_API_TOKEN to a read-only token to also review your zone settings.
