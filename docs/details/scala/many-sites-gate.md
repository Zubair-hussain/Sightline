# Gate several sites in Scala

Fail if any site in a list scores below 80.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Scala CLI with Scala 3. Reading JSON uses uPickle (ujson).

## Code: `audit.scala`

```scala
import scala.sys.process.*

@main def audit(): Unit =
  val npx = if (System.getProperty("os.name").startsWith("Windows")) "npx.cmd" else "npx"
  val codes = Seq("https://example.com", "https://example.org").map { site =>
    Seq(npx, "-y", "@zubair-hussain/sightline", site, "--quiet", "--fail-under", "80").!
  }
  sys.exit(if codes.forall(_ == 0) then 0 else 1)
```

Run it with: `scala-cli run audit.scala`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
