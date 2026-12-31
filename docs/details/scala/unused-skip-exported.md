# Skip exported names in Scala

For libraries, where exports are used by other projects.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Scala CLI with Scala 3. Reading JSON uses uPickle (ujson).

## Code: `audit.scala`

```scala
import scala.sys.process.*

@main def audit(): Unit =
  val npx = if (System.getProperty("os.name").startsWith("Windows")) "npx.cmd" else "npx"
  sys.exit(Seq(npx, "-y", "@zubair-hussain/sightline", "unused", "./src", "--skip-exported").!)
```

Run it with: `scala-cli run audit.scala`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
