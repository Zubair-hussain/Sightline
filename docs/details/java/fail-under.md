# Fail a build on a low score in Java

Exit with code 1 when the overall score is below 80.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Java 17 or newer. Reading JSON uses Jackson (com.fasterxml.jackson.core:jackson-databind).

## Code: `Audit.java`

```java
// Audit.java
public class Audit {
    public static void main(String[] args) throws Exception {
        var npx = System.getProperty("os.name").startsWith("Windows") ? "npx.cmd" : "npx";
        int code = new ProcessBuilder(npx, "-y", "@zubair-hussain/sightline", "https://example.com", "--fail-under", "80").inheritIO().start().waitFor();
        System.exit(code);
    }
}
```

Run it with: `java Audit.java  (add -cp with the Jackson jars when reading JSON)`

> Exit codes: 0 passed, 1 below the threshold, 2 the audit could not run.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
