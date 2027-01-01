# Call your own server: website health in Scala

Audit website health with one POST request to a Sightline server you run. No npm package needed by the caller.

## You need

- Scala CLI with Scala 3. Reading JSON uses uPickle (ujson).

## Code: `audit.scala`

```scala
import java.net.URI
import java.net.http.*

@main def audit(): Unit =
  val request = HttpRequest.newBuilder(URI.create("http://localhost:3000/api/audit"))
    .header("content-type", "application/json")
    .POST(HttpRequest.BodyPublishers.ofString("""{"url":"https://example.com","modules":["website"]}""")).build()
  val text = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString()).body()
  println(text.trim.split("\n").last)
```

Run it with: `scala-cli run audit.scala`

> Start your own server first: `docker run -p 3000:8080 ghcr.io/zubair-hussain/sightline:latest`, or `npm run web` in a clone of the repository. The answer is one JSON object per line; the last line holds the report.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
