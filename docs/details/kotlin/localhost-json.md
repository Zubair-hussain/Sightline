# Save the localhost check as JSON in Kotlin

The preview, every bot, every address and every check, for your own code.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Kotlin 1.9 or newer on Java 17. Reading JSON uses org.json:json.

## Code: `Audit.kt`

```kotlin
fun main() {
    val npx = if (System.getProperty("os.name").startsWith("Windows")) "npx.cmd" else "npx"
    val code = ProcessBuilder(npx, "-y", "@zubair-hussain/sightline", "local", "3000", "--json", "localhost.json").inheritIO().start().waitFor()
    kotlin.system.exitProcess(code)
}
```

Run it with: `kotlinc Audit.kt -include-runtime -d audit.jar && java -jar audit.jar`

> Start your own dev server first and use its port. Without a port, `local` finds the running site itself.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
