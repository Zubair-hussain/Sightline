# Fail a build when a secret is found in Swift

Exit with code 1 if anything is found.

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

exit(try npx(["-y", "@zubair-hussain/sightline", "secrets", "./my-project", "--fail-on-found"]))
```

Run it with: `swift audit.swift`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
