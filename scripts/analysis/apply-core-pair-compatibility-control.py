from pathlib import Path
import os
variant=os.environ['VARIANT']
if variant=='old-pair':
    Path('head-bus/lib/coupled-pair-routing.ts').write_bytes(Path('base-bus/lib/coupled-pair-routing.ts').read_bytes())
elif variant=='old-finish':
    p=Path('head-bus/lib/finish-surface-timing.ts');s=p.read_text()
    old='(policy.preserveTiming || coupled.has(trace.connection_name!))'
    assert s.count(old)==1;p.write_text(s.replace(old,'policy.preserveTiming'))
elif variant=='old-fanout':
    import re
    p=Path('head-bus/node_modules/@tscircuit/fanout-solver/lib/route-local-signal-dogbones.ts');s=p.read_text()
    s,count=re.subn(r'allowNonAdjacentBoundarySites:\s*!input\.outline\?\.length,', 'allowNonAdjacentBoundarySites: !input.outline?.length && input.connections.some(connection => connection.pointsToConnect.length > 2),',s)
    assert count==1;p.write_text(s)
elif variant!='current':
    raise ValueError(variant)
print('CORE_COMPATIBILITY_CONTROL:'+variant)
