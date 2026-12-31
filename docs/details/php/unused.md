# Find unused code in PHP

TypeScript, JavaScript, Rust, Java and CSS that is written but never used. Writes sightline-unused.log.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- PHP 8 or newer, with allow_url_fopen for the API.

## Code: `audit.php`

```php
<?php
$command = 'npx ' . implode(' ', array_map('escapeshellarg', ['-y', '@zubair-hussain/sightline', 'unused', './src']));
passthru($command, $code);
exit($code);
```

Run it with: `php audit.php`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
