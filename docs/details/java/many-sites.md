# Audit several sites in Java

Loop over a list of sites and collect the exit codes.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Java 17 or newer. Reading JSON uses Jackson (com.fasterxml.jackson.core:jackson-databind).

## Code: `Audit.java`

```java
// Audit.java
public class Audit {
    public static void main(String[] args) throws Exception {
        var npx = System.getProperty("os.name").startsWith("Windows") ? "npx.cmd" : "npx";
        int failed = 0;
        for (var site : new String[] { "https://example.com", "https://example.org" }) {
            int code = new ProcessBuilder(npx, "-y", "@zubair-hussain/sightline", site, "--quiet").inheritIO().start().waitFor();
            if (code != 0) failed = 1;
        }
        System.exit(failed);
    }
}
```

Run it with: `java Audit.java  (add -cp with the Jackson jars when reading JSON)`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
