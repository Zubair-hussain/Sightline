# Call your own server: every server audit in Kotlin

Audit every server audit with one POST request to a Sightline server you run. No npm package needed by the caller.

## You need

- Kotlin 1.9 or newer on Java 17. Reading JSON uses org.json:json.

## Code: `Audit.kt`

```kotlin
import java.net.URI
import java.net.http.*

fun main() {
    val request = HttpRequest.newBuilder(URI.create("http://localhost:3000/api/audit"))
        .header("content-type", "application/json")
        .POST(HttpRequest.BodyPublishers.ofString("""{"url":"https://example.com","modules":["seo","hreflang","links","website","cloudflare","security"]}""")).build()
    val text = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString()).body()
    println(text.trim().lines().last())
}
```

Run it with: `kotlinc Audit.kt -include-runtime -d audit.jar && java -jar audit.jar`

> Start your own server first: `docker run -p 3000:8080 ghcr.io/zubair-hussain/sightline:latest`, or `npm run web` in a clone of the repository. The answer is one JSON object per line; the last line holds the report.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
