# Check whether found keys still work in Scala

Ask each provider with one read-only request.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Scala CLI with Scala 3. Reading JSON uses uPickle (ujson).

## Code: `audit.scala`

```scala
import scala.sys.process.*

@main def audit(): Unit =
  val npx = if (System.getProperty("os.name").startsWith("Windows")) "npx.cmd" else "npx"
  sys.exit(Seq(npx, "-y", "@zubair-hussain/sightline", "secrets", "./my-project", "--verify", "--i-own-this").!)
```

Run it with: `scala-cli run audit.scala`

> Only for your own site or code: this sends each found key to its provider.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
