# Export Playwright tests in Python

A TypeScript test file for Playwright, built from the audit.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Python 3.8 or newer, standard library only.

## Code: `audit.py`

```python
import shutil
import subprocess
import sys

result = subprocess.run([shutil.which("npx"), "-y", "@zubair-hussain/sightline", "https://example.com", "--test-cases", "site.spec.ts"])
sys.exit(result.returncode)
```

Run it with: `python audit.py`
