# Check more links in Java

Raise the number of links that are status-checked (default 150).

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Java 17 or newer. Reading JSON uses Jackson (com.fasterxml.jackson.core:jackson-databind).

## Code: `Audit.java`

```java
// Audit.java
public class Audit {
    public static void main(String[] args) throws Exception {
        var npx = System.getProperty("os.name").startsWith("Windows") ? "npx.cmd" : "npx";
        int code = new ProcessBuilder(npx, "-y", "@zubair-hussain/sightline", "https://example.com", "--links", "500").inheritIO().start().waitFor();
        System.exit(code);
    }
}
```

Run it with: `java Audit.java  (add -cp with the Jackson jars when reading JSON)`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
