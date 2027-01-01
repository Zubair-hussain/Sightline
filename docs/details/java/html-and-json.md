# Save HTML and JSON together in Java

One audit, a report for people and one for programs.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Java 17 or newer. Reading JSON uses Jackson (com.fasterxml.jackson.core:jackson-databind).

## Code: `Audit.java`

```java
// Audit.java
public class Audit {
    public static void main(String[] args) throws Exception {
        var npx = System.getProperty("os.name").startsWith("Windows") ? "npx.cmd" : "npx";
        int code = new ProcessBuilder(npx, "-y", "@zubair-hussain/sightline", "https://example.com", "--html", "report.html", "--json", "report.json").inheritIO().start().waitFor();
        System.exit(code);
    }
}
```

Run it with: `java Audit.java  (add -cp with the Jackson jars when reading JSON)`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
