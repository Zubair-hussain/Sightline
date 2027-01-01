# Export test cases as Markdown in Kotlin

A test plan you can paste into an issue or wiki.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Kotlin 1.9 or newer on Java 17. Reading JSON uses org.json:json.

## Code: `Audit.kt`

```kotlin
fun main() {
    val npx = if (System.getProperty("os.name").startsWith("Windows")) "npx.cmd" else "npx"
    val code = ProcessBuilder(npx, "-y", "@zubair-hussain/sightline", "https://example.com", "--test-cases", "tests.md").inheritIO().start().waitFor()
    kotlin.system.exitProcess(code)
}
```

Run it with: `kotlinc Audit.kt -include-runtime -d audit.jar && java -jar audit.jar`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
