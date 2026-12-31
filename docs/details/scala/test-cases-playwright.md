# Export Playwright tests in Scala

A TypeScript test file for Playwright, built from the audit.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Scala CLI with Scala 3. Reading JSON uses uPickle (ujson).

## Code: `audit.scala`

```scala
import scala.sys.process.*

@main def audit(): Unit =
  val npx = if (System.getProperty("os.name").startsWith("Windows")) "npx.cmd" else "npx"
  sys.exit(Seq(npx, "-y", "@zubair-hussain/sightline", "https://example.com", "--test-cases", "site.spec.ts").!)
```

Run it with: `scala-cli run audit.scala`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
