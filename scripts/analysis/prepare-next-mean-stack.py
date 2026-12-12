import json
from pathlib import Path

dependencies = {
    'tscircuit': '0.0.3341',
    '@tscircuit/core': 'https://pkg.pr.new/tscircuit/core/@tscircuit/core@79fe1cb',
    '@tscircuit/capacity-autorouter': '0.0.1176',
    '@tscircuit/bus-lanes-solver': 'https://jscdn.tscircuit.com/@tscircuit/bus-lanes-solver/0.0.80.tgz',
    '@tscircuit/fanout-solver': '0.0.108',
    '@tscircuit/checks': 'https://pkg.pr.new/tscircuit/checks/@tscircuit/checks@f10a1d2',
    '@tscircuit/props': 'https://pkg.pr.new/tscircuit/props/@tscircuit/props@5882db4',
    'circuit-json': 'https://pkg.pr.new/tscircuit/circuit-json@ff7a371',
    'circuit-to-svg': '0.0.463',
    '@tscircuit/core-ddr-benchmark': 'github:ShiboSoftwareDev/core-ddr-benchmark#69fbd34817cc4cbc1b5c425409cbfec5dbff6627',
}
for side in ['head', 'validator']:
    root = Path('.runtime') / side
    root.mkdir(parents=True, exist_ok=True)
    selected = dict(dependencies)
    if side == 'validator':
        selected.update({'@tscircuit/core': '0.0.2526', '@tscircuit/checks': '0.0.285', '@tscircuit/props': '0.0.751', 'circuit-json': '0.0.567'})
    (root / 'package.json').write_text(json.dumps({'private': True, 'type': 'module', 'dependencies': selected}, indent=2) + '\n')
    (root / 'index.ts').write_text('export { RootCircuit } from "@tscircuit/core"\n')
    (root / 'tsconfig.json').write_text(json.dumps({'compilerOptions': {'jsx': 'react-jsx', 'module': 'ESNext', 'moduleResolution': 'Bundler', 'target': 'ESNext'}}))
