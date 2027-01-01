# Save the localhost check as JSON in Python

The preview, every bot, every address and every check, for your own code.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Python 3.8 or newer, standard library only.

## Code: `audit.py`

```python
import shutil
import subprocess
import sys

result = subprocess.run([shutil.which("npx"), "-y", "@zubair-hussain/sightline", "local", "3000", "--json", "localhost.json"])
sys.exit(result.returncode)
```

Run it with: `python audit.py`

> Start your own dev server first and use its port. Without a port, `local` finds the running site itself.
