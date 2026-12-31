# Gate several sites in Dart

Fail if any site in a list scores below 80.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Dart 3 or newer.

## Code: `audit.dart`

```dart
import 'dart:io';

Future<int> npx(List<String> args) async {
  final p = await Process.start('npx', args, mode: ProcessStartMode.inheritStdio, runInShell: true);
  return p.exitCode;
}

Future<void> main() async {
  for (final site in ['https://example.com', 'https://example.org']) {
    if (await npx(['-y', '@zubair-hussain/sightline', site, '--quiet', '--fail-under', '80']) != 0) exitCode = 1;
  }
}
```

Run it with: `dart run audit.dart`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
