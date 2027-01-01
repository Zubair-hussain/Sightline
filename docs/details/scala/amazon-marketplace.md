# Audit a listing on another marketplace in Scala

Choose the Amazon site, here Germany.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Scala CLI with Scala 3. Reading JSON uses uPickle (ujson).

## Code: `audit.scala`

```scala
import scala.sys.process.*

@main def audit(): Unit =
  val npx = if (System.getProperty("os.name").startsWith("Windows")) "npx.cmd" else "npx"
  sys.exit(Seq(npx, "-y", "@zubair-hussain/sightline", "amazon", "B08N5WRWNW", "--marketplace", "de").!)
```

Run it with: `scala-cli run audit.scala`

> Needs your own APIFY_TOKEN in the environment. Apify bills your account for each product.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
