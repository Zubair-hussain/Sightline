# Check whether found keys still work in Swift

Ask each provider with one read-only request.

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

exit(try npx(["-y", "@zubair-hussain/sightline", "secrets", "./my-project", "--verify", "--i-own-this"]))
```

Run it with: `swift audit.swift`

> Only for your own site or code: this sends each found key to its provider.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
