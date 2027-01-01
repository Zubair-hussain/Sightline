# Gate several sites in PHP

Fail if any site in a list scores below 80.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- PHP 8 or newer, with allow_url_fopen for the API.

## Code: `audit.php`

```php
<?php
$failed = 0;
foreach (['https://example.com', 'https://example.org'] as $site) {
    passthru('npx ' . implode(' ', array_map('escapeshellarg', ['-y', '@zubair-hussain/sightline', $site, '--quiet', '--fail-under', '80'])), $code);
    if ($code !== 0) $failed = 1;
}
exit($failed);
```

Run it with: `php audit.php`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
