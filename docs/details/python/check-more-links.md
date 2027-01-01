# Check more links in Python

Raise the number of links that are status-checked (default 150).

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Python 3.8 or newer, standard library only.

## Code: `audit.py`

```python
import shutil
import subprocess
import sys

result = subprocess.run([shutil.which("npx"), "-y", "@zubair-hussain/sightline", "https://example.com", "--links", "500"])
sys.exit(result.returncode)
```

Run it with: `python audit.py`
