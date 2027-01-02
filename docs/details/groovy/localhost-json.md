# Save the localhost check as JSON in Groovy

The preview, every bot, every address and every check, for your own code.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Groovy 4 or newer. Also works inside a Jenkins script step.

## Code: `audit.groovy`

```groovy
def npx = System.getProperty('os.name').startsWith('Windows') ? 'npx.cmd' : 'npx'
def process = new ProcessBuilder(npx, '-y', '@zubair-hussain/sightline', 'local', '3000', '--json', 'localhost.json').inheritIO().start()
System.exit(process.waitFor())
```

Run it with: `groovy audit.groovy`

> Start your own dev server first and use its port. Without a port, `local` finds the running site itself.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
