# Fail a build on a low score in Python

Exit with code 1 when the overall score is below 80.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Python 3.8 or newer, standard library only.

## Code: `audit.py`

```python
import shutil
import subprocess
import sys

result = subprocess.run([shutil.which("npx"), "-y", "@zubair-hussain/sightline", "https://example.com", "--fail-under", "80"])
sys.exit(result.returncode)
```

Run it with: `python audit.py`

> Exit codes: 0 passed, 1 below the threshold, 2 the audit could not run.
