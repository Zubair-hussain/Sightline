# Check your site on localhost in Python

See the link preview, what robots.txt allows each bot and which addresses are wrong, before you deploy. Works with a dev server in any language.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Python 3.8 or newer, standard library only.

## Code: `audit.py`

```python
import shutil
import subprocess
import sys

result = subprocess.run([shutil.which("npx"), "-y", "@zubair-hussain/sightline", "local", "3000"])
sys.exit(result.returncode)
```

Run it with: `python audit.py`

> Start your own dev server first and use its port. Without a port, `local` finds the running site itself.
