import json
from pathlib import Path
exec(Path("scripts/analysis/prepare-next-published-runtimes.py").read_text())
p = Path(".runtime/head/package.json")
j = json.loads(p.read_text())
pack = json.loads(Path("../packages/autorouter-pack.json").read_text())[0]
spec = "file:" + str((Path("../packages") / pack["filename"]).resolve())
j["dependencies"]["@tscircuit/capacity-autorouter"] = spec
j["overrides"] = {"@tscircuit/capacity-autorouter": spec}
p.write_text(json.dumps(j, indent=2)+"\n")
