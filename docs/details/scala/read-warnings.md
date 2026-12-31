# Read the warnings in Scala

Run an audit and loop over every warning.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Scala CLI with Scala 3. Reading JSON uses uPickle (ujson).

## Code: `audit.scala`

```scala
//> using dep com.lihaoyi::upickle:3.3.1
import scala.sys.process.*

@main def audit(): Unit =
  val npx = if (System.getProperty("os.name").startsWith("Windows")) "npx.cmd" else "npx"
  Seq(npx, "-y", "@zubair-hussain/sightline", "https://example.com", "--json", "report.json").!
  val source = scala.io.Source.fromFile("report.json", "UTF-8")
  val report = ujson.read(source.mkString)
  source.close()
  println(s"Score ${report("score")}")
  for
    (name, category) <- report("categories").obj
    check <- category("checks").arr
    if check("status").str == "warn"
  do println(s"$name ${check("title").str} - ${check("fix").str}")
```

Run it with: `scala-cli run audit.scala`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
