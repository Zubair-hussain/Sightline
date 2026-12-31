# Check whether found keys still work in PHP

Ask each provider with one read-only request.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- PHP 8 or newer, with allow_url_fopen for the API.

## Code: `audit.php`

```php
<?php
$command = 'npx ' . implode(' ', array_map('escapeshellarg', ['-y', '@zubair-hussain/sightline', 'secrets', './my-project', '--verify', '--i-own-this']));
passthru($command, $code);
exit($code);
```

Run it with: `php audit.php`

> Only for your own site or code: this sends each found key to its provider.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
