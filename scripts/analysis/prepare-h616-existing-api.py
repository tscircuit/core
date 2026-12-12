import json
from pathlib import Path

packages = Path('../packages').resolve()
packed = json.loads((packages / 'core-pack.json').read_text())[0]
runtime = Path('.runtime/existing')
runtime.mkdir(parents=True, exist_ok=True)
dependencies = {
    'tscircuit': '0.0.3341',
    '@tscircuit/core': 'file:' + str(packages / packed['filename']),
    '@tscircuit/capacity-autorouter': '0.0.1176',
    '@tscircuit/bus-lanes-solver': 'https://jscdn.tscircuit.com/@tscircuit/bus-lanes-solver/0.0.80.tgz',
    '@tscircuit/fanout-solver': '0.0.108',
    '@tscircuit/checks': '0.0.285',
    '@tscircuit/props': '0.0.751',
    'circuit-json': '0.0.567',
    'circuit-to-svg': '0.0.463',
    '@tscircuit/core-ddr-benchmark': 'github:ShiboSoftwareDev/core-ddr-benchmark#69fbd34817cc4cbc1b5c425409cbfec5dbff6627',
}
(runtime / 'package.json').write_text(json.dumps({'private': True, 'type': 'module', 'dependencies': dependencies}, indent=2) + '\n')
(runtime / 'index.ts').write_text('export { RootCircuit } from "@tscircuit/core"\n')
(runtime / 'tsconfig.json').write_text(json.dumps({'compilerOptions': {'jsx': 'react-jsx', 'module': 'ESNext', 'moduleResolution': 'Bundler', 'target': 'ESNext'}}))
