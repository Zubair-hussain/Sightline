# Crawl more pages in Python

Raise the number of pages read for site-wide SEO checks (default 15).

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Python 3.8 or newer, standard library only.

## Code: `audit.py`

```python
import shutil
import subprocess
import sys

result = subprocess.run([shutil.which("npx"), "-y", "@zubair-hussain/sightline", "https://example.com", "--pages", "50"])
sys.exit(result.returncode)
```

Run it with: `python audit.py`
