# Gate several sites in TypeScript

Fail if any site in a list scores below 80.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Node.js 22.18 or newer (runs .mts files directly).

## Code: `audit.mts`

```ts
import { spawnSync } from 'node:child_process';

let failed = 0;
for (const site of ['https://example.com', 'https://example.org']) {
  const args = ['-y', '@zubair-hussain/sightline', site, '--quiet', '--fail-under', '80'];
  const { status } = process.platform === 'win32'
  ? spawnSync('cmd', ['/c', 'npx', ...args], { stdio: 'inherit' })
  : spawnSync('npx', args, { stdio: 'inherit' });
  console.log(site, 'exit code', status);
  if (status !== 0) failed++;
}
process.exit(failed ? 1 : 0);
```

Run it with: `node audit.mts`
