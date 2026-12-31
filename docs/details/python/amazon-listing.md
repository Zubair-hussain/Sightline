# Audit an Amazon listing in Python

Read a product by its ASIN and say what to improve.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Python 3.8 or newer, standard library only.

## Code: `audit.py`

```python
import shutil
import subprocess
import sys

result = subprocess.run([shutil.which("npx"), "-y", "@zubair-hussain/sightline", "amazon", "B08N5WRWNW"])
sys.exit(result.returncode)
```

Run it with: `python audit.py`

> Needs your own APIFY_TOKEN in the environment. Apify bills your account for each product.
