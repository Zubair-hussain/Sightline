# Crawl more pages in Scala

Raise the number of pages read for site-wide SEO checks (default 15).

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Scala CLI with Scala 3. Reading JSON uses uPickle (ujson).

## Code: `audit.scala`

```scala
import scala.sys.process.*

@main def audit(): Unit =
  val npx = if (System.getProperty("os.name").startsWith("Windows")) "npx.cmd" else "npx"
  sys.exit(Seq(npx, "-y", "@zubair-hussain/sightline", "https://example.com", "--pages", "50").!)
```

Run it with: `scala-cli run audit.scala`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
