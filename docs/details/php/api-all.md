# Call your own server: every server audit in PHP

Audit every server audit with one POST request to a Sightline server you run. No npm package needed by the caller.

## You need

- PHP 8 or newer, with allow_url_fopen for the API.

## Code: `audit.php`

```php
<?php
$context = stream_context_create(['http' => [
    'method' => 'POST',
    'header' => 'Content-Type: application/json',
    'content' => '{"url":"https://example.com","modules":["seo","hreflang","links","website","cloudflare","security"]}',
    'timeout' => 90,
]]);
$text = file_get_contents('http://localhost:3000/api/audit', false, $context);
$lines = explode("\n", trim($text));
$last = json_decode(end($lines), true, 512, JSON_THROW_ON_ERROR);
echo $last['report']['score'] ?? $last['error'], "\n";
```

Run it with: `php audit.php`

> Start your own server first: `docker run -p 3000:8080 ghcr.io/zubair-hussain/sightline:latest`, or `npm run web` in a clone of the repository. The answer is one JSON object per line; the last line holds the report.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
