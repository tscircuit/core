import json
import os
import subprocess
from pathlib import Path

mode = os.environ['SOURCE_MODE']
if mode == 'direction_and_context':
    subprocess.run(['python3', 'scripts/analysis/try-next-icepi-allocation.py'], env={**os.environ, 'SOURCE_MODE': 'terminal_layer_context'}, check=True)
elif mode != 'direction_only':
    raise ValueError('Unknown direction control')
p = Path('../fanout/lib/route-local-signal-dogbones.ts')
s = p.read_text()
old = '''  if (
    input.connections.some(
      (connection) => connection.pointsToConnect.length > 2,
    )
  ) {'''
assert s.count(old) == 1
p.write_text(s.replace(old, '  {'))
os.symlink(str(Path('../bus/node_modules').resolve()), '../fanout/node_modules')
p = Path('../bus/node_modules/@tscircuit/fanout-solver/package.json')
j = json.loads(p.read_text())
entry = (p.parent / (j.get('module') or j['main'])).resolve()
assert entry.is_file()
shim = Path('../bus/fanout-source-override.ts')
shim.write_text('export * from ' + json.dumps(str(entry)) + '\nexport { routeLocalSignalDogbones } from "../fanout/lib/route-local-signal-dogbones.ts"\n')
j['main'] = str(shim.resolve())
j['module'] = str(shim.resolve())
j.pop('exports', None)
p.write_text(json.dumps(j))
