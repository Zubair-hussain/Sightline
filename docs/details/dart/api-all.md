# Call your own server: every server audit in Dart

Audit every server audit with one POST request to a Sightline server you run. No npm package needed by the caller.

## You need

- Dart 3 or newer.

## Code: `audit.dart`

```dart
import 'dart:convert';
import 'dart:io';

Future<void> main() async {
  final request = await HttpClient().postUrl(Uri.parse('http://localhost:3000/api/audit'));
  request.headers.contentType = ContentType.json;
  request.write('{"url":"https://example.com","modules":["seo","hreflang","links","website","cloudflare","security"]}');
  final response = await request.close();
  final text = await response.transform(utf8.decoder).join();
  print(text.trim().split('\n').last);
}
```

Run it with: `dart run audit.dart`

> Start your own server first: `docker run -p 3000:8080 ghcr.io/zubair-hussain/sightline:latest`, or `npm run web` in a clone of the repository. The answer is one JSON object per line; the last line holds the report.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
