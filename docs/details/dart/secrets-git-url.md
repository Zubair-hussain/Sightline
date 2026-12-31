# Scan a Git URL for secrets in Dart

Clone to a temporary folder and scan the whole history.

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
  exitCode = await npx(['-y', '@zubair-hussain/sightline', 'secrets', 'https://github.com/your-name/your-repo.git']);
}
```

Run it with: `dart run audit.dart`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
