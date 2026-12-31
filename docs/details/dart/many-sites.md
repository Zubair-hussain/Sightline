# Audit several sites in Dart

Loop over a list of sites and collect the exit codes.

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
    if (await npx(['-y', '@zubair-hussain/sightline', site, '--quiet']) != 0) exitCode = 1;
  }
}
```

Run it with: `dart run audit.dart`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
