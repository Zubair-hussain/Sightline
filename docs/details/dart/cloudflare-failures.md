# Read failed checks: Cloudflare and DNS in Dart

Run only the Cloudflare and DNS audit and loop over what failed.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Dart 3 or newer.

## Code: `audit.dart`

```dart
import 'dart:convert';
import 'dart:io';

Future<int> npx(List<String> args) async {
  final p = await Process.start('npx', args, mode: ProcessStartMode.inheritStdio, runInShell: true);
  return p.exitCode;
}

Future<void> main() async {
  await npx(['-y', '@zubair-hussain/sightline', 'https://example.com', '--modules', 'cloudflare', '--json', 'report.json']);
  final report = jsonDecode(await File('report.json').readAsString()) as Map<String, dynamic>;
  print('Score ${report['score']}');
  (report['categories'] as Map<String, dynamic>).forEach((name, category) {
    for (final c in (category['checks'] as List).where((c) => c['status'] == 'fail')) {
      print('$name ${c['title']} - ${c['fix']}');
    }
  });
}
```

Run it with: `dart run audit.dart`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
