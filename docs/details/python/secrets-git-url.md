# Scan a Git URL for secrets in Python

Clone to a temporary folder and scan the whole history.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Python 3.8 or newer, standard library only.

## Code: `audit.py`

```python
import shutil
import subprocess
import sys

result = subprocess.run([shutil.which("npx"), "-y", "@zubair-hussain/sightline", "secrets", "https://github.com/your-name/your-repo.git"])
sys.exit(result.returncode)
```

Run it with: `python audit.py`
