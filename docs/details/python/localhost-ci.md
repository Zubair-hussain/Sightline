# Stop a deploy when a localhost check fails in Python

Start your site in CI, then exit with code 1 when something fails.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Python 3.8 or newer, standard library only.

## Code: `audit.py`

```python
import shutil
import subprocess
import sys

result = subprocess.run([shutil.which("npx"), "-y", "@zubair-hussain/sightline", "local", "3000", "--fail-on-found"])
sys.exit(result.returncode)
```

Run it with: `python audit.py`

> Start your own dev server first and use its port. Without a port, `local` finds the running site itself.
