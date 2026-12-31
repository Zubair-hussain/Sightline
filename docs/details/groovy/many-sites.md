# Audit several sites in Groovy

Loop over a list of sites and collect the exit codes.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Groovy 4 or newer. Also works inside a Jenkins script step.

## Code: `audit.groovy`

```groovy
def npx = System.getProperty('os.name').startsWith('Windows') ? 'npx.cmd' : 'npx'
def failed = 0
['https://example.com', 'https://example.org'].each { site ->
    def code = new ProcessBuilder(npx, '-y', '@zubair-hussain/sightline', site, '--quiet').inheritIO().start().waitFor()
    if (code != 0) failed = 1
}
System.exit(failed)
```

Run it with: `groovy audit.groovy`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
