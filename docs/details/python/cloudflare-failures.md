# Read failed checks: Cloudflare and DNS in Python

Run only the Cloudflare and DNS audit and loop over what failed.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Python 3.8 or newer, standard library only.

## Code: `audit.py`

```python
import json
import shutil
import subprocess
import sys

sys.stdout.reconfigure(encoding="utf-8")
subprocess.run([shutil.which("npx"), "-y", "@zubair-hussain/sightline", "https://example.com", "--modules", "cloudflare", "--json", "report.json"])

with open("report.json", encoding="utf-8") as f:
    report = json.load(f)
print("Score", report["score"])
for name, category in report["categories"].items():
    for check in category["checks"]:
        if check["status"] == "fail":
            print(name, check["title"], "-", check["fix"])
```

Run it with: `python audit.py`
