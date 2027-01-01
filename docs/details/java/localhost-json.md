# Save the localhost check as JSON in Java

The preview, every bot, every address and every check, for your own code.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Java 17 or newer. Reading JSON uses Jackson (com.fasterxml.jackson.core:jackson-databind).

## Code: `Audit.java`

```java
// Audit.java
public class Audit {
    public static void main(String[] args) throws Exception {
        var npx = System.getProperty("os.name").startsWith("Windows") ? "npx.cmd" : "npx";
        int code = new ProcessBuilder(npx, "-y", "@zubair-hussain/sightline", "local", "3000", "--json", "localhost.json").inheritIO().start().waitFor();
        System.exit(code);
    }
}
```

Run it with: `java Audit.java  (add -cp with the Jackson jars when reading JSON)`

> Start your own dev server first and use its port. Without a port, `local` finds the running site itself.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
