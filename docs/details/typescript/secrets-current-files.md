# Scan current files only in TypeScript

Skip Git history and scan what is in the folder now.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Node.js 22.18 or newer (runs .mts files directly).

## Code: `audit.mts`

```ts
import { spawnSync } from 'node:child_process';

const args = ['-y', '@zubair-hussain/sightline', 'secrets', './my-project', '--no-history'];
const { status } = process.platform === 'win32'
  ? spawnSync('cmd', ['/c', 'npx', ...args], { stdio: 'inherit' })
  : spawnSync('npx', args, { stdio: 'inherit' });
process.exit(status ?? 2);
```

Run it with: `node audit.mts`
