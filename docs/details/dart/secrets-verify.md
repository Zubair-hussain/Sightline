# Check whether found keys still work in Dart

Ask each provider with one read-only request.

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
  exitCode = await npx(['-y', '@zubair-hussain/sightline', 'secrets', './my-project', '--verify', '--i-own-this']);
}
```

Run it with: `dart run audit.dart`

> Only for your own site or code: this sends each found key to its provider.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
