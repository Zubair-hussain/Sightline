# Read failed checks: Cloudflare security in Java

Run only the Cloudflare security audit and loop over what failed.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Java 17 or newer. Reading JSON uses Jackson (com.fasterxml.jackson.core:jackson-databind).

## Code: `Audit.java`

```java
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.File;

public class Audit {
    public static void main(String[] args) throws Exception {
        var npx = System.getProperty("os.name").startsWith("Windows") ? "npx.cmd" : "npx";
        new ProcessBuilder(npx, "-y", "@zubair-hussain/sightline", "https://example.com", "--modules", "security", "--json", "report.json").inheritIO().start().waitFor();
        var report = new ObjectMapper().readTree(new File("report.json"));
        System.out.println("Score " + report.get("score"));
        for (var category : report.get("categories"))
            for (var check : category.get("checks"))
                if (check.get("status").asText().equals("fail"))
                    System.out.println(check.get("title").asText() + " - " + check.get("fix").asText());
    }
}
```

Run it with: `java Audit.java  (add -cp with the Jackson jars when reading JSON)`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
