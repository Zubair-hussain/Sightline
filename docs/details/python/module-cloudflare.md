# Audit only: Cloudflare and DNS in Python

Check proxying, edge caching, TLS, DNSSEC, CAA, SPF and DMARC.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Python 3.8 or newer, standard library only.

## Code: `audit.py`

```python
import shutil
import subprocess
import sys

result = subprocess.run([shutil.which("npx"), "-y", "@zubair-hussain/sightline", "https://example.com", "--modules", "cloudflare"])
sys.exit(result.returncode)
```

Run it with: `python audit.py`

> Set CLOUDFLARE_API_TOKEN to a read-only token to also review your zone settings.
