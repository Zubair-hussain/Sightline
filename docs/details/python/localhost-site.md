# Compare localhost with your public address in Python

Check that the canonical link, og:url, sitemap and robots.txt all use the address the site will have.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Python 3.8 or newer, standard library only.

## Code: `audit.py`

```python
import shutil
import subprocess
import sys

result = subprocess.run([shutil.which("npx"), "-y", "@zubair-hussain/sightline", "local", "localhost:3000/about", "--site", "https://example.com"])
sys.exit(result.returncode)
```

Run it with: `python audit.py`

> Start your own dev server first and use its port. Without a port, `local` finds the running site itself.
