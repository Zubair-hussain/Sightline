# Read failed checks: Cloudflare security in PHP

Run only the Cloudflare security audit and loop over what failed.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- PHP 8 or newer, with allow_url_fopen for the API.

## Code: `audit.php`

```php
<?php
passthru('npx ' . implode(' ', array_map('escapeshellarg', ['-y', '@zubair-hussain/sightline', 'https://example.com', '--modules', 'security', '--json', 'report.json'])));
$report = json_decode(file_get_contents('report.json'), true, 512, JSON_THROW_ON_ERROR);
echo "Score {$report['score']}\n";
foreach ($report['categories'] as $name => $category) {
    foreach ($category['checks'] as $check) {
        if ($check['status'] === 'fail') {
            echo "$name {$check['title']} - {$check['fix']}\n";
        }
    }
}
```

Run it with: `php audit.php`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
