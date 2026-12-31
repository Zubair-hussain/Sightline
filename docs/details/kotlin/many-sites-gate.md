# Gate several sites in Kotlin

Fail if any site in a list scores below 80.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Kotlin 1.9 or newer on Java 17. Reading JSON uses org.json:json.

## Code: `Audit.kt`

```kotlin
fun main() {
    val npx = if (System.getProperty("os.name").startsWith("Windows")) "npx.cmd" else "npx"
    var failed = 0
    for (site in listOf("https://example.com", "https://example.org")) {
        val code = ProcessBuilder(npx, "-y", "@zubair-hussain/sightline", site, "--quiet", "--fail-under", "80").inheritIO().start().waitFor()
        if (code != 0) failed = 1
    }
    kotlin.system.exitProcess(failed)
}
```

Run it with: `kotlinc Audit.kt -include-runtime -d audit.jar && java -jar audit.jar`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
