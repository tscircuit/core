from pathlib import Path
import subprocess
patch=Path(__file__).with_name("native-via-attachment-control.patch").resolve()
subprocess.run(["git","apply","--check",str(patch)],cwd="autorouter",check=True)
subprocess.run(["git","apply",str(patch)],cwd="autorouter",check=True)
