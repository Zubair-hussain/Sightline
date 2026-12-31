# Save unused code as JSON in Python

For your own tooling.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Python 3.8 or newer, standard library only.

## Code: `audit.py`

```python
import shutil
import subprocess
import sys

result = subprocess.run([shutil.which("npx"), "-y", "@zubair-hussain/sightline", "unused", "./src", "--json", "unused.json"])
sys.exit(result.returncode)
```

Run it with: `python audit.py`
