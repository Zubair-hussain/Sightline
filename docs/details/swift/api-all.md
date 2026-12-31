# Call your own server: every server audit in Swift

Audit every server audit with one POST request to a Sightline server you run. No npm package needed by the caller.

## You need

- Swift 5.7 or newer on macOS or Linux.

## Code: `audit.swift`

```swift
import Foundation
#if canImport(FoundationNetworking)
import FoundationNetworking
#endif

var request = URLRequest(url: URL(string: "http://localhost:3000/api/audit")!)
request.httpMethod = "POST"
request.setValue("application/json", forHTTPHeaderField: "content-type")
request.httpBody = Data(#"{"url":"https://example.com","modules":["seo","hreflang","links","website","cloudflare","security"]}"#.utf8)
let done = DispatchSemaphore(value: 0)
URLSession.shared.dataTask(with: request) { data, _, error in
    let text = String(data: data ?? Data(), encoding: .utf8) ?? ""
    print(text.split(separator: "\n").last ?? "\(String(describing: error))")
    done.signal()
}.resume()
done.wait()
```

Run it with: `swift audit.swift`

> Start your own server first: `docker run -p 3000:8080 ghcr.io/zubair-hussain/sightline:latest`, or `npm run web` in a clone of the repository. The answer is one JSON object per line; the last line holds the report.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
