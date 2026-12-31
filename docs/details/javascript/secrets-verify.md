# Check whether found keys still work in JavaScript

Ask each provider with one read-only request.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Nothing else.

## Code: `audit.mjs`

```js
import { spawnSync } from 'node:child_process';

const args = ['-y', '@zubair-hussain/sightline', 'secrets', './my-project', '--verify', '--i-own-this'];
const { status } = process.platform === 'win32'
  ? spawnSync('cmd', ['/c', 'npx', ...args], { stdio: 'inherit' })
  : spawnSync('npx', args, { stdio: 'inherit' });
process.exit(status ?? 2);
```

Run it with: `node audit.mjs`

> Only for your own site or code: this sends each found key to its provider.
