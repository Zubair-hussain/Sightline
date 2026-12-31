# Call your own server: every server audit in TypeScript

Audit every server audit with one POST request to a Sightline server you run. No npm package needed by the caller.

## You need

- Node.js 22.18 or newer (runs .mts files directly).

## Code: `audit.mts`

```ts
const response = await fetch('http://localhost:3000/api/audit', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({"url":"https://example.com","modules":["seo","hreflang","links","website","cloudflare","security"]}),
});
if (!response.ok) throw new Error(`HTTP ${response.status}`);
const lines = (await response.text()).trim().split('\n');
const last = JSON.parse(lines.at(-1)!);
if (last.type !== 'report') throw new Error(last.error);
console.log('Score', last.report.score);
```

Run it with: `node audit.mts`

> Start your own server first: `docker run -p 3000:8080 ghcr.io/zubair-hussain/sightline:latest`, or `npm run web` in a clone of the repository. The answer is one JSON object per line; the last line holds the report.
