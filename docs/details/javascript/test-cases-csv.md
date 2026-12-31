# Export test cases as CSV in JavaScript

A launch-day test plan that opens in Excel or Google Sheets.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Nothing else.

## Code: `audit.mjs`

```js
import { spawnSync } from 'node:child_process';

const args = ['-y', '@zubair-hussain/sightline', 'https://example.com', '--test-cases', 'tests.csv'];
const { status } = process.platform === 'win32'
  ? spawnSync('cmd', ['/c', 'npx', ...args], { stdio: 'inherit' })
  : spawnSync('npx', args, { stdio: 'inherit' });
process.exit(status ?? 2);
```

Run it with: `node audit.mjs`
