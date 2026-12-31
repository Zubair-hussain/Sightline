# Read failed checks: Cloudflare security in TypeScript

Run only the Cloudflare security audit and loop over what failed.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Node.js 22.18 or newer (runs .mts files directly).

## Code: `audit.mts`

```ts
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const args = ['-y', '@zubair-hussain/sightline', 'https://example.com', '--modules', 'security', '--json', 'report.json'];
process.platform === 'win32'
  ? spawnSync('cmd', ['/c', 'npx', ...args], { stdio: 'inherit' })
  : spawnSync('npx', args, { stdio: 'inherit' });

interface Check { title: string; status: string; fix: string }
interface Report { score: number | null; categories: Record<string, { checks: Check[] }> }
const report: Report = JSON.parse(readFileSync('report.json', 'utf8'));
console.log('Score', report.score);
for (const [name, category] of Object.entries(report.categories)) {
  for (const check of category.checks.filter((c) => c.status === 'fail')) console.log(name, check.title, '-', check.fix);
}
```

Run it with: `node audit.mts`
