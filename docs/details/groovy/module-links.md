# Audit only: Links in Groovy

Check broken links, redirects, empty links and unsafe target=_blank.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Groovy 4 or newer. Also works inside a Jenkins script step.

## Code: `audit.groovy`

```groovy
def npx = System.getProperty('os.name').startsWith('Windows') ? 'npx.cmd' : 'npx'
def process = new ProcessBuilder(npx, '-y', '@zubair-hussain/sightline', 'https://example.com', '--modules', 'links').inheritIO().start()
System.exit(process.waitFor())
```

Run it with: `groovy audit.groovy`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
