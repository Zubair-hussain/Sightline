# Read failed checks: Cloudflare security in Swift

Run only the Cloudflare security audit and loop over what failed.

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

_ = try npx(["-y", "@zubair-hussain/sightline", "https://example.com", "--modules", "security", "--json", "report.json"])
let data = try Data(contentsOf: URL(fileURLWithPath: "report.json"))
let report = try JSONSerialization.jsonObject(with: data) as! [String: Any]
print("Score", report["score"] ?? "n/a")
for (name, value) in report["categories"] as! [String: [String: Any]] {
    for check in value["checks"] as! [[String: Any]] where check["status"] as? String == "fail" {
        print(name, check["title"]!, "-", check["fix"]!)
    }
}
```

Run it with: `swift audit.swift`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
