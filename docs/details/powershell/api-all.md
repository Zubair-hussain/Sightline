# Call your own server: every server audit in PowerShell

Audit every server audit with one POST request to a Sightline server you run. No npm package needed by the caller.

## You need

- Windows PowerShell 5.1 or PowerShell 7.

## Code: `audit.ps1`

```powershell
$body = '{"url":"https://example.com","modules":["seo","hreflang","links","website","cloudflare","security"]}'
$response = Invoke-WebRequest -Uri 'http://localhost:3000/api/audit' -Method Post -ContentType 'application/json' -Body $body -UseBasicParsing
# This content type arrives as bytes, not text.
$text = [System.Text.Encoding]::UTF8.GetString($response.RawContentStream.ToArray())
$last = $text.Trim().Split("`n")[-1] | ConvertFrom-Json
if ($last.type -ne 'report') { throw $last.error }
"Score $($last.report.score)"
```

Run it with: `powershell -ExecutionPolicy Bypass -File audit.ps1`

> Start your own server first: `docker run -p 3000:8080 ghcr.io/zubair-hussain/sightline:latest`, or `npm run web` in a clone of the repository. The answer is one JSON object per line; the last line holds the report.
