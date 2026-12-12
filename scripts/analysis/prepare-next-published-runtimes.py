import json
from pathlib import Path
for side in ["base", "head", "validator"]:
    previous = side == "base"
    root = Path(".runtime") / side
    root.mkdir(parents=True, exist_ok=True)
    deps = {
        "tscircuit": "0.0.3344" if previous else "0.0.3346",
        "@tscircuit/core": "0.0.2528" if previous else "0.0.2529",
        "@tscircuit/capacity-autorouter": "0.0.1176",
        "@tscircuit/fanout-solver": "0.0.108",
        "@tscircuit/checks": "0.0.285",
        "@tscircuit/props": "0.0.754",
        "circuit-json": "0.0.570",
        "circuit-to-svg": "0.0.463",
        "@tscircuit/core-ddr-benchmark": "github:ShiboSoftwareDev/core-ddr-benchmark#" + ("02a2dee87536092d61312265bdd9c51f575a30e4" if previous else "831c08fb0f4582088b363bf0c8dac9db9fb3c7ba"),
        "@tscircuit/bus-lanes-solver": "https://jscdn.tscircuit.com/@tscircuit/bus-lanes-solver/" + ("0.0.79" if previous else "0.0.81") + ".tgz",
    }
    (root / "package.json").write_text(json.dumps({"private": True, "type": "module", "dependencies": deps}, indent=2) + "\n")
    (root / "index.ts").write_text('export { RootCircuit } from "tscircuit"\n')
    (root / "tsconfig.json").write_text(json.dumps({"compilerOptions": {"jsx": "react-jsx", "module": "ESNext", "moduleResolution": "Bundler", "target": "ESNext"}}))
