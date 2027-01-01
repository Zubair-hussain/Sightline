# Read failed checks: Cloudflare and DNS in JavaScript

Run only the Cloudflare and DNS audit and loop over what failed.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Nothing else.

## Code: `audit.mjs`

```js
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const args = ['-y', '@zubair-hussain/sightline', 'https://example.com', '--modules', 'cloudflare', '--json', 'report.json'];
process.platform === 'win32'
  ? spawnSync('cmd', ['/c', 'npx', ...args], { stdio: 'inherit' })
  : spawnSync('npx', args, { stdio: 'inherit' });

const report = JSON.parse(readFileSync('report.json', 'utf8'));
console.log('Score', report.score);
for (const [name, category] of Object.entries(report.categories)) {
  for (const check of category.checks.filter((c) => c.status === 'fail')) console.log(name, check.title, '-', check.fix);
}
```

Run it with: `node audit.mjs`
