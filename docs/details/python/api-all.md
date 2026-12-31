# Call your own server: every server audit in Python

Audit every server audit with one POST request to a Sightline server you run. No npm package needed by the caller.

## You need

- Python 3.8 or newer, standard library only.

## Code: `audit.py`

```python
import json
import urllib.request

request = urllib.request.Request(
    "http://localhost:3000/api/audit",
    data=json.dumps({"url":"https://example.com","modules":["seo","hreflang","links","website","cloudflare","security"]}).encode(),
    headers={"content-type": "application/json", "user-agent": "sightline-example"},
)
with urllib.request.urlopen(request, timeout=90) as response:
    last = json.loads(response.read().decode().strip().split("\n")[-1])
if last["type"] != "report":
    raise SystemExit(last["error"])
print("Score", last["report"]["score"])
```

Run it with: `python audit.py`

> Start your own server first: `docker run -p 3000:8080 ghcr.io/zubair-hussain/sightline:latest`, or `npm run web` in a clone of the repository. The answer is one JSON object per line; the last line holds the report.
