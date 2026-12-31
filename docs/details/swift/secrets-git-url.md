# Scan a Git URL for secrets in Swift

Clone to a temporary folder and scan the whole history.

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

exit(try npx(["-y", "@zubair-hussain/sightline", "secrets", "https://github.com/your-name/your-repo.git"]))
```

Run it with: `swift audit.swift`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
