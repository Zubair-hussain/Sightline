# Call your own server: every server audit in Java

Audit every server audit with one POST request to a Sightline server you run. No npm package needed by the caller.

## You need

- Java 17 or newer. Reading JSON uses Jackson (com.fasterxml.jackson.core:jackson-databind).

## Code: `Audit.java`

```java
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

public class Audit {
    public static void main(String[] args) throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://localhost:3000/api/audit"))
            .header("content-type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString("{\"url\":\"https://example.com\",\"modules\":[\"seo\",\"hreflang\",\"links\",\"website\",\"cloudflare\",\"security\"]}")).build();
        var text = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString()).body();
        var lines = text.strip().split("\n");
        System.out.println(lines[lines.length - 1]);
    }
}
```

Run it with: `java Audit.java  (add -cp with the Jackson jars when reading JSON)`

> Start your own server first: `docker run -p 3000:8080 ghcr.io/zubair-hussain/sightline:latest`, or `npm run web` in a clone of the repository. The answer is one JSON object per line; the last line holds the report.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
