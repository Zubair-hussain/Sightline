# Audit several sites in Python

Loop over a list of sites and collect the exit codes.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Python 3.8 or newer, standard library only.

## Code: `audit.py`

```python
import shutil
import subprocess
import sys

failed = 0
for site in ["https://example.com", "https://example.org"]:
    code = subprocess.run([shutil.which("npx"), "-y", "@zubair-hussain/sightline", site, "--quiet"]).returncode
    print(site, "exit code", code)
    failed += code != 0
sys.exit(1 if failed else 0)
```

Run it with: `python audit.py`
