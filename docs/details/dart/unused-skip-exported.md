# Skip exported names in Dart

For libraries, where exports are used by other projects.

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
  exitCode = await npx(['-y', '@zubair-hussain/sightline', 'unused', './src', '--skip-exported']);
}
```

Run it with: `dart run audit.dart`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
