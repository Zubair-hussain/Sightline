# Gate several sites in Swift

Fail if any site in a list scores below 80.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Swift 5.7 or newer on macOS or Linux.

## Code: `audit.swift`

```swift
import Foundation

func npx(_ arguments: [String]) throws -> Int32 {
    let process = Process()
    process.executableURL = URL(fileURLWithPath: "/usr/bin/env")
    process.arguments = ["npx"] + arguments
    try process.run()
    process.waitUntilExit()
    return process.terminationStatus
}

var failed: Int32 = 0
for site in ["https://example.com", "https://example.org"] {
    if try npx(["-y", "@zubair-hussain/sightline", site, "--quiet", "--fail-under", "80"]) != 0 { failed = 1 }
}
exit(failed)
```

Run it with: `swift audit.swift`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
