# Save an Amazon audit as JSON in PHP

Keep the result for your own code.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- PHP 8 or newer, with allow_url_fopen for the API.

## Code: `audit.php`

```php
<?php
$command = 'npx ' . implode(' ', array_map('escapeshellarg', ['-y', '@zubair-hussain/sightline', 'amazon', 'B08N5WRWNW', '--json', 'amazon.json']));
passthru($command, $code);
exit($code);
```

Run it with: `php audit.php`

> Needs your own APIFY_TOKEN in the environment. Apify bills your account for each product.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
