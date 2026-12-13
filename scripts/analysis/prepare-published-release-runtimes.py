import json
from pathlib import Path
for side, sdk in [("base", "0.0.3346"), ("head", "0.0.3348")]:
    root = Path(".runtime") / side
    root.mkdir(parents=True, exist_ok=True)
    deps = {"tscircuit": sdk, "@tscircuit/core-ddr-benchmark": "github:ShiboSoftwareDev/core-ddr-benchmark#348439fad2cc87a2b0eede35f630e828c56060db"}
    (root / "package.json").write_text(json.dumps({"private": True, "type": "module", "dependencies": deps}, indent=2) + "\n")
    (root / "index.ts").write_text('export { RootCircuit } from "tscircuit"\n')
    (root / "tsconfig.json").write_text(json.dumps({"compilerOptions": {"jsx": "react-jsx", "module": "ESNext", "moduleResolution": "Bundler", "target": "ESNext"}}))
