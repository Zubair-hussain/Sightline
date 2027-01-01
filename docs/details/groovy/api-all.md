# Call your own server: every server audit in Groovy

Audit every server audit with one POST request to a Sightline server you run. No npm package needed by the caller.

## You need

- Groovy 4 or newer. Also works inside a Jenkins script step.

## Code: `audit.groovy`

```groovy
def connection = new URL('http://localhost:3000/api/audit').openConnection()
connection.requestMethod = 'POST'
connection.setRequestProperty('content-type', 'application/json')
connection.doOutput = true
connection.outputStream.withWriter { it << '{"url":"https://example.com","modules":["seo","hreflang","links","website","cloudflare","security"]}' }
println connection.inputStream.text.trim().readLines().last()
```

Run it with: `groovy audit.groovy`

> Start your own server first: `docker run -p 3000:8080 ghcr.io/zubair-hussain/sightline:latest`, or `npm run web` in a clone of the repository. The answer is one JSON object per line; the last line holds the report.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
