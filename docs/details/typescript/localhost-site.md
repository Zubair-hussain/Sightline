# Compare localhost with your public address in TypeScript

Check that the canonical link, og:url, sitemap and robots.txt all use the address the site will have.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Node.js 22.18 or newer (runs .mts files directly).

## Code: `audit.mts`

```ts
import { spawnSync } from 'node:child_process';

const args = ['-y', '@zubair-hussain/sightline', 'local', 'localhost:3000/about', '--site', 'https://example.com'];
const { status } = process.platform === 'win32'
  ? spawnSync('cmd', ['/c', 'npx', ...args], { stdio: 'inherit' })
  : spawnSync('npx', args, { stdio: 'inherit' });
process.exit(status ?? 2);
```

Run it with: `node audit.mts`

> Start your own dev server first and use its port. Without a port, `local` finds the running site itself.
