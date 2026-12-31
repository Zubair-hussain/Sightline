# Read failed checks: Cloudflare and DNS in Groovy

Run only the Cloudflare and DNS audit and loop over what failed.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Groovy 4 or newer. Also works inside a Jenkins script step.

## Code: `audit.groovy`

```groovy
import groovy.json.JsonSlurper

def npx = System.getProperty('os.name').startsWith('Windows') ? 'npx.cmd' : 'npx'
new ProcessBuilder(npx, '-y', '@zubair-hussain/sightline', 'https://example.com', '--modules', 'cloudflare', '--json', 'report.json').inheritIO().start().waitFor()
def report = new JsonSlurper().parse(new File('report.json'), 'UTF-8')
println "Score ${report.score}"
report.categories.each { name, category ->
    category.checks.findAll { it.status == 'fail' }.each { println "$name ${it.title} - ${it.fix}" }
}
```

Run it with: `groovy audit.groovy`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
