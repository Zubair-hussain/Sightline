# Read failed checks: Cloudflare security in Kotlin

Run only the Cloudflare security audit and loop over what failed.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Kotlin 1.9 or newer on Java 17. Reading JSON uses org.json:json.

## Code: `Audit.kt`

```kotlin
import org.json.JSONObject
import java.io.File

fun main() {
    val npx = if (System.getProperty("os.name").startsWith("Windows")) "npx.cmd" else "npx"
    ProcessBuilder(npx, "-y", "@zubair-hussain/sightline", "https://example.com", "--modules", "security", "--json", "report.json").inheritIO().start().waitFor()
    val report = JSONObject(File("report.json").readText())
    println("Score ${report.opt("score")}")
    val categories = report.getJSONObject("categories")
    for (name in categories.keys()) {
        val checks = categories.getJSONObject(name).getJSONArray("checks")
        for (i in 0 until checks.length()) {
            val c = checks.getJSONObject(i)
            if (c.getString("status") == "fail") println("$name ${c.getString("title")} - ${c.getString("fix")}")
        }
    }
}
```

Run it with: `kotlinc Audit.kt -include-runtime -d audit.jar && java -jar audit.jar`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
