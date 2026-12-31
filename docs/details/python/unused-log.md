# Choose the log file in Python

Write the findings to a file you name.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Python 3.8 or newer, standard library only.

## Code: `audit.py`

```python
import shutil
import subprocess
import sys

result = subprocess.run([shutil.which("npx"), "-y", "@zubair-hussain/sightline", "unused", "./src", "--log", "unused.log"])
sys.exit(result.returncode)
```

Run it with: `python audit.py`
