# Check whether found keys still work in Python

Ask each provider with one read-only request.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Python 3.8 or newer, standard library only.

## Code: `audit.py`

```python
import shutil
import subprocess
import sys

result = subprocess.run([shutil.which("npx"), "-y", "@zubair-hussain/sightline", "secrets", "./my-project", "--verify", "--i-own-this"])
sys.exit(result.returncode)
```

Run it with: `python audit.py`

> Only for your own site or code: this sends each found key to its provider.
