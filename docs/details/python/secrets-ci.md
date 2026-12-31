# Fail a build when a secret is found in Python

Exit with code 1 if anything is found.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Python 3.8 or newer, standard library only.

## Code: `audit.py`

```python
import shutil
import subprocess
import sys

result = subprocess.run([shutil.which("npx"), "-y", "@zubair-hussain/sightline", "secrets", "./my-project", "--fail-on-found"])
sys.exit(result.returncode)
```

Run it with: `python audit.py`
