# Save secret findings as JSON in TypeScript

Values are masked in the file.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Node.js 22.18 or newer (runs .mts files directly).

## Code: `audit.mts`

```ts
import { spawnSync } from 'node:child_process';

const args = ['-y', '@zubair-hussain/sightline', 'secrets', './my-project', '--json', 'secrets.json'];
const { status } = process.platform === 'win32'
  ? spawnSync('cmd', ['/c', 'npx', ...args], { stdio: 'inherit' })
  : spawnSync('npx', args, { stdio: 'inherit' });
process.exit(status ?? 2);
```

Run it with: `node audit.mts`
