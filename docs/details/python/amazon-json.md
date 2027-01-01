# Save an Amazon audit as JSON in Python

Keep the result for your own code.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Python 3.8 or newer, standard library only.

## Code: `audit.py`

```python
import shutil
import subprocess
import sys

result = subprocess.run([shutil.which("npx"), "-y", "@zubair-hussain/sightline", "amazon", "B08N5WRWNW", "--json", "amazon.json"])
sys.exit(result.returncode)
```

Run it with: `python audit.py`

> Needs your own APIFY_TOKEN in the environment. Apify bills your account for each product.
