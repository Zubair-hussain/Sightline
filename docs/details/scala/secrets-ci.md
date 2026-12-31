# Fail a build when a secret is found in Scala

Exit with code 1 if anything is found.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Scala CLI with Scala 3. Reading JSON uses uPickle (ujson).

## Code: `audit.scala`

```scala
import scala.sys.process.*

@main def audit(): Unit =
  val npx = if (System.getProperty("os.name").startsWith("Windows")) "npx.cmd" else "npx"
  sys.exit(Seq(npx, "-y", "@zubair-hussain/sightline", "secrets", "./my-project", "--fail-on-found").!)
```

Run it with: `scala-cli run audit.scala`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
