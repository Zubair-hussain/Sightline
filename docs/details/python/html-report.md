# Save an HTML report in Python

Write a standalone report styled like the audited site.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Python 3.8 or newer, standard library only.

## Code: `audit.py`

```python
import shutil
import subprocess
import sys

result = subprocess.run([shutil.which("npx"), "-y", "@zubair-hussain/sightline", "https://example.com", "--html", "report.html"])
sys.exit(result.returncode)
```

Run it with: `python audit.py`
