# Check your site on localhost in Scala

See the link preview, what robots.txt allows each bot and which addresses are wrong, before you deploy. Works with a dev server in any language.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Scala CLI with Scala 3. Reading JSON uses uPickle (ujson).

## Code: `audit.scala`

```scala
import scala.sys.process.*

@main def audit(): Unit =
  val npx = if (System.getProperty("os.name").startsWith("Windows")) "npx.cmd" else "npx"
  sys.exit(Seq(npx, "-y", "@zubair-hussain/sightline", "local", "3000").!)
```

Run it with: `scala-cli run audit.scala`

> Start your own dev server first and use its port. Without a port, `local` finds the running site itself.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
