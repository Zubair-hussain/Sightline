# Save an HTML report in PHP

Write a standalone report styled like the audited site.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- PHP 8 or newer, with allow_url_fopen for the API.

## Code: `audit.php`

```php
<?php
$command = 'npx ' . implode(' ', array_map('escapeshellarg', ['-y', '@zubair-hussain/sightline', 'https://example.com', '--html', 'report.html']));
passthru($command, $code);
exit($code);
```

Run it with: `php audit.php`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
