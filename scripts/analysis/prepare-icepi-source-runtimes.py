import json
import os
import runpy
from pathlib import Path

runpy.run_path('scripts/analysis/prepare-next-mean-stack.py')
base = json.loads(Path('.runtime/head/package.json').read_text())
benchmark = '8415df0ee2a7e5c3c5ffaacc688d911226c58a76' if os.environ['REQUEST'] == 'complete' else '69fbd34817cc4cbc1b5c425409cbfec5dbff6627'
for side in ['base', 'head']:
    root = Path('.runtime') / side
    root.mkdir(parents=True, exist_ok=True)
    package = json.loads(json.dumps(base))
    folder = Path('../packages') / side
    report = json.loads((folder / 'core-pack.json').read_text())[0]
    package['dependencies']['@tscircuit/core'] = 'file:' + str((folder / report['filename']).resolve())
    package['dependencies']['@tscircuit/core-ddr-benchmark'] = 'github:ShiboSoftwareDev/core-ddr-benchmark#' + benchmark
    if side == 'head':
        bus_head = json.loads((folder / 'proof.json').read_text())['busSource']
        package['dependencies']['@tscircuit/bus-lanes-solver'] = 'https://pkg.pr.new/tscircuit/bus-lanes-solver/@tscircuit/bus-lanes-solver@' + bus_head[:7]
    (root / 'package.json').write_text(json.dumps(package, indent=2) + '\n')
    (root / 'index.ts').write_text('export { RootCircuit } from "@tscircuit/core"\n')
    (root / 'tsconfig.json').write_text(Path('.runtime/head/tsconfig.json').read_text())
