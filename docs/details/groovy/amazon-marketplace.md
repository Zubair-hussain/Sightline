# Audit a listing on another marketplace in Groovy

Choose the Amazon site, here Germany.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Groovy 4 or newer. Also works inside a Jenkins script step.

## Code: `audit.groovy`

```groovy
def npx = System.getProperty('os.name').startsWith('Windows') ? 'npx.cmd' : 'npx'
def process = new ProcessBuilder(npx, '-y', '@zubair-hussain/sightline', 'amazon', 'B08N5WRWNW', '--marketplace', 'de').inheritIO().start()
System.exit(process.waitFor())
```

Run it with: `groovy audit.groovy`

> Needs your own APIFY_TOKEN in the environment. Apify bills your account for each product.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
